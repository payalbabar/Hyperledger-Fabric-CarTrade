'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const ProcurementContract = require('../chaincode/procurement/lib/procurement-contract');
const IDCContract = require('../chaincode/idc/lib/idc-contract');

function makeContext(msp, options = {}) {
    const state = new Map();
    const privateState = new Map();

    for (const [key, value] of Object.entries(options.state || {})) {
        state.set(key, Buffer.from(
            typeof value === 'string' ? value : JSON.stringify(value)
        ));
    }

    for (const [key, value] of Object.entries(options.privateState || {})) {
        privateState.set(key, Buffer.from(
            typeof value === 'string' ? value : JSON.stringify(value)
        ));
    }

    const ctx = {
        clientIdentity: {
            getMSPID: () => msp,
            getAttributeValue: (name) =>
                name === 'idc.minter' ? options.minterAttribute : null
        },
        stub: {
            getState: async (key) => state.get(key) || Buffer.alloc(0),
            putState: async (key, value) => state.set(key, Buffer.from(value)),
            getPrivateData: async (_collection, key) =>
                privateState.get(key) || Buffer.alloc(0),
            putPrivateData: async (_collection, key, value) =>
                privateState.set(key, Buffer.from(value)),
            getTransient: () => new Map(),
            getTxTimestamp: async () => ({ seconds: { toString: () => '1' } }),
            getChannelID: () => 'procurement',
            invokeChaincode: async () => ({ status: 200 })
        }
    };

    return { ctx, state, privateState };
}

function equipment(overrides = {}) {
    return {
        type: 'EQUIPMENT',
        equipmentId: 'EQ001',
        name: 'CNC Milling Machine',
        manufacturer: 'Siemens',
        serialNumber: 'CNC20260001',
        year: 2026,
        owner: 'Org1MSP',
        status: 'REGISTERED',
        ...overrides
    };
}

function purchaseOrder(overrides = {}) {
    return {
        type: 'PURCHASE_ORDER',
        purchaseOrderId: 'PO001',
        equipmentId: 'EQ001',
        buyerMSP: 'Org2MSP',
        supplierMSP: 'Org1MSP',
        status: 'CREATED',
        ...overrides
    };
}

function procurementContext(msp, eqOverrides = {}, poOverrides = {}) {
    return makeContext(msp, {
        state: {
            EQ001: equipment(eqOverrides),
            'po:PO001': purchaseOrder(poOverrides)
        },
        privateState: {
            EQ001: {
                equipmentId: 'EQ001',
                currency: 'INR',
                originalPrice: 2500000,
                discount: 200000,
                finalPrice: 2300000
            }
        }
    });
}

test('1. Duplicate equipment registration is rejected', async () => {
    const { ctx } = procurementContext('Org1MSP');
    const contract = new ProcurementContract();

    await assert.rejects(
        contract.RegisterEquipment(
            ctx, 'EQ001', 'CNC Milling Machine', 'Siemens', 'CNC20260001', '2026'
        ),
        /already exists/i
    );
});

test('2. Org3 cannot register equipment', async () => {
    const { ctx } = makeContext('Org3MSP');
    const contract = new ProcurementContract();

    await assert.rejects(
        contract.RegisterEquipment(
            ctx, 'EQ002', 'CNC Milling Machine', 'Siemens', 'CNC20260002', '2026'
        ),
        /Only Org1MSP/i
    );
});

test('3. Inspection before dispatch is rejected', async () => {
    const { ctx } = procurementContext('Org3MSP', { status: 'REGISTERED' });
    const contract = new ProcurementContract();

    await assert.rejects(
        contract.RecordInspection(ctx, 'EQ001', 'true', 'Premature inspection'),
        /only after dispatch/i
    );
});

test('4. Sales organization cannot record QA inspection', async () => {
    const { ctx } = procurementContext(
        'Org1MSP', { status: 'DISPATCHED' }
    );
    const contract = new ProcurementContract();

    await assert.rejects(
        contract.RecordInspection(ctx, 'EQ001', 'true', 'Unauthorized inspection'),
        /Only Org3MSP/i
    );
});

test('5. Payment before inspection approval is rejected', async () => {
    const { ctx } = procurementContext(
        'Org2MSP', { status: 'DISPATCHED' }, { status: 'DISPATCHED' }
    );
    const contract = new ProcurementContract();

    await assert.rejects(
        contract.PayEquipment(ctx, 'EQ001', 'PO001'),
        /inspection|approved|state/i
    );
});

test('6. Payment for rejected equipment is rejected', async () => {
    const { ctx } = procurementContext(
        'Org2MSP',
        { status: 'REJECTED', inspectionStatus: 'REJECTED' },
        { status: 'DISPATCHED' }
    );
    const contract = new ProcurementContract();

    await assert.rejects(
        contract.PayEquipment(ctx, 'EQ001', 'PO001'),
        /inspection|approved|state|rejected/i
    );
});

test('7. Transfer with insufficient IDC balance is rejected', async () => {
    const { ctx } = makeContext('Org2MSP', {
        state: {
            'idc:balance:Org2MSP': '100',
            'idc:balance:Org1MSP': '0'
        }
    });
    const contract = new IDCContract();

    await assert.rejects(
        contract.Transfer(ctx, 'Org2MSP', 'Org1MSP', '200'),
        /Insufficient IDC balance/i
    );
});

test('8. Unauthorized organization cannot mint IDC', async () => {
    const { ctx } = makeContext('Org3MSP', {
        state: { 'idc:initialized': 'true' }
    });
    const contract = new IDCContract();

    await assert.rejects(
        contract.Mint(ctx, 'Org3MSP', '100'),
        /FORBIDDEN|Only Org2MSP/i
    );
});

test('9. Repeated equipment payment is rejected', async () => {
    const { ctx } = procurementContext(
        'Org2MSP',
        {
            status: 'INSPECTION_APPROVED',
            inspectionStatus: 'APPROVED',
            paymentStatus: 'PAID'
        },
        { status: 'PAID' }
    );
    const contract = new ProcurementContract();

    await assert.rejects(
        contract.PayEquipment(ctx, 'EQ001', 'PO001'),
        /already been settled|already.*paid|conflict/i
    );
});

test('10. Ownership cannot transfer before payment', async () => {
    const { ctx } = procurementContext(
        'Org1MSP',
        {
            status: 'INSPECTION_APPROVED',
            inspectionStatus: 'APPROVED',
            paymentStatus: 'UNPAID'
        },
        { status: 'INSPECTION_APPROVED' }
    );
    const contract = new ProcurementContract();

    await assert.rejects(
        contract.TransferOwnership(ctx, 'EQ001', 'PO001'),
        /requires payment|INVALID_STATE/i
    );
});
