'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const IDCContract = require('../chaincode/idc/lib/idc-contract');

function createContext(mspId, attributes = {}) {
    const state = new Map();

    const ctx = {
        clientIdentity: {
            getMSPID: () => mspId,
            getAttributeValue: (name) => attributes[name] || null
        },
        stub: {
            getState: async (key) => state.has(key)
                ? Buffer.from(state.get(key))
                : Buffer.alloc(0),
            putState: async (key, value) => {
                state.set(key, Buffer.from(value).toString());
            }
        }
    };

    return {
        ctx,
        state,
        as: (id, attrs = {}) => {
            ctx.clientIdentity.getMSPID = () => id;
            ctx.clientIdentity.getAttributeValue =
                (name) => attrs[name] || null;
        }
    };
}

test('Initialize creates the initial supply and restricts minter access', async () => {
    const contract = new IDCContract();
    const ledger = createContext('Org2MSP', { 'idc.minter': 'true' });

    const result = JSON.parse(await contract.Initialize(ledger.ctx));

    assert.equal(result.totalSupply, '3000000');
    assert.equal(await contract.BalanceOf(ledger.ctx, 'Org2MSP'), '3000000');
    assert.equal(await contract.TotalSupply(ledger.ctx), '3000000');

    await assert.rejects(
        contract.Initialize(ledger.ctx),
        /already initialized/
    );

    const unauthorized = createContext('Org1MSP', { 'idc.minter': 'true' });
    await assert.rejects(
        contract.Initialize(unauthorized.ctx),
        /FORBIDDEN/
    );
});

test('Mint increases recipient balance and total supply', async () => {
    const contract = new IDCContract();
    const ledger = createContext('Org2MSP', { 'idc.minter': 'true' });

    await contract.Initialize(ledger.ctx);
    await contract.Mint(ledger.ctx, 'Org1MSP', '100');

    assert.equal(await contract.BalanceOf(ledger.ctx, 'Org1MSP'), '100');
    assert.equal(await contract.TotalSupply(ledger.ctx), '3000100');

    await assert.rejects(
        contract.Mint(ledger.ctx, 'Org1MSP', '0'),
        /Invalid token amount/
    );
});

test('Transfer moves tokens and rejects unauthorized or insufficient transfers', async () => {
    const contract = new IDCContract();
    const ledger = createContext('Org2MSP', { 'idc.minter': 'true' });

    await contract.Initialize(ledger.ctx);
    await contract.Transfer(ledger.ctx, 'Org2MSP', 'Org1MSP', '250');

    assert.equal(await contract.BalanceOf(ledger.ctx, 'Org2MSP'), '2999750');
    assert.equal(await contract.BalanceOf(ledger.ctx, 'Org1MSP'), '250');

    await assert.rejects(
        contract.Transfer(ledger.ctx, 'Org1MSP', 'Org2MSP', '1'),
        /sender must be the caller/
    );

    await assert.rejects(
        contract.Transfer(ledger.ctx, 'Org2MSP', 'Org1MSP', '99999999'),
        /Insufficient IDC balance/
    );
});

test('Approve, Allowance and TransferFrom enforce and consume allowance', async () => {
    const contract = new IDCContract();
    const ledger = createContext('Org2MSP', { 'idc.minter': 'true' });

    await contract.Initialize(ledger.ctx);
    await contract.Transfer(ledger.ctx, 'Org2MSP', 'Org1MSP', '100');

    ledger.as('Org1MSP');
    await contract.Approve(ledger.ctx, 'Org1MSP', 'Org2MSP', '60');

    assert.equal(
        await contract.Allowance(ledger.ctx, 'Org1MSP', 'Org2MSP'),
        '60'
    );

    ledger.as('Org2MSP');
    await contract.TransferFrom(
        ledger.ctx, 'Org2MSP', 'Org1MSP', 'Org2MSP', '25'
    );

    assert.equal(await contract.BalanceOf(ledger.ctx, 'Org1MSP'), '75');
    assert.equal(
        await contract.Allowance(ledger.ctx, 'Org1MSP', 'Org2MSP'),
        '35'
    );

    await assert.rejects(
        contract.TransferFrom(
            ledger.ctx, 'Org2MSP', 'Org1MSP', 'Org2MSP', '50'
        ),
        /Insufficient IDC allowance/
    );
});

test('Burn decreases account balance and total supply', async () => {
    const contract = new IDCContract();
    const ledger = createContext('Org2MSP', { 'idc.minter': 'true' });

    await contract.Initialize(ledger.ctx);
    await contract.Burn(ledger.ctx, 'Org2MSP', '500');

    assert.equal(await contract.BalanceOf(ledger.ctx, 'Org2MSP'), '2999500');
    assert.equal(await contract.TotalSupply(ledger.ctx), '2999500');

    await assert.rejects(
        contract.Burn(ledger.ctx, 'Org2MSP', '99999999'),
        /Insufficient IDC balance/
    );
});

test('BalanceOf returns zero for an account without a balance', async () => {
    const contract = new IDCContract();
    const ledger = createContext('Org1MSP');

    assert.equal(await contract.BalanceOf(ledger.ctx, 'UnknownMSP'), '0');
    assert.equal(await contract.TotalSupply(ledger.ctx), '0');
});
