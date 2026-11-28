'use strict';

const { Contract } = require('fabric-contract-api');

class IDCContract extends Contract {
    _msp(ctx) {
        return ctx.clientIdentity.getMSPID();
    }

    _amount(amount) {
        if (!/^[0-9]+$/.test(String(amount)) || BigInt(amount) <= 0n) {
            throw new Error('Invalid token amount');
        }
        return BigInt(amount);
    }

    async _balance(ctx, mspId) {
        const data = await ctx.stub.getState(`idc:balance:${mspId}`);
        return data.length ? BigInt(data.toString()) : 0n;
    }

    async _setBalance(ctx, mspId, value) {
        await ctx.stub.putState(
            `idc:balance:${mspId}`,
            Buffer.from(value.toString())
        );
    }

    async _supply(ctx) {
        const data = await ctx.stub.getState('idc:totalSupply');
        return data.length ? BigInt(data.toString()) : 0n;
    }

    _requireMinter(ctx) {
        if (this._msp(ctx) !== 'Org2MSP') {
            throw new Error('[FORBIDDEN] Only Org2MSP may mint or initialize IDC');
        }

        const allowed = ctx.clientIdentity.getAttributeValue('idc.minter');
        if (allowed !== 'true') {
            throw new Error('[FORBIDDEN] IDC minter attribute is required');
        }
    }

    async Initialize(ctx) {
        this._requireMinter(ctx);

        const existing = await ctx.stub.getState('idc:initialized');
        if (existing.length) {
            throw new Error('IDC is already initialized');
        }

        const initialSupply = 3000000n;

        await this._setBalance(ctx, 'Org1MSP', 0n);
        await this._setBalance(ctx, 'Org2MSP', initialSupply);
        await ctx.stub.putState(
            'idc:totalSupply',
            Buffer.from(initialSupply.toString())
        );
        await ctx.stub.putState('idc:initialized', Buffer.from('true'));
        await ctx.stub.putState(
            'idc:tokenInfo',
            Buffer.from(JSON.stringify({
                name: 'IndustrialCoin',
                symbol: 'IDC',
                decimals: 0
            }))
        );

        return JSON.stringify({
            name: 'IndustrialCoin',
            symbol: 'IDC',
            totalSupply: initialSupply.toString(),
            Org1MSP: '0',
            Org2MSP: initialSupply.toString()
        });
    }

    async Mint(ctx, toMSP, amount) {
        this._requireMinter(ctx);

        const initialized = await ctx.stub.getState('idc:initialized');
        if (!initialized.length) {
            throw new Error('Initialize IDC first');
        }

        const value = this._amount(amount);
        const balance = await this._balance(ctx, toMSP);
        const supply = await this._supply(ctx);

        await this._setBalance(ctx, toMSP, balance + value);
        await ctx.stub.putState(
            'idc:totalSupply',
            Buffer.from((supply + value).toString())
        );

        return `Minted ${value} IDC to ${toMSP}`;
    }

    async BalanceOf(ctx, mspId) {
        return (await this._balance(ctx, mspId)).toString();
    }

    async Transfer(ctx, fromMSP, toMSP, amount) {
        if (this._msp(ctx) !== fromMSP) {
            throw new Error('Access denied: sender must be the caller');
        }
        if (fromMSP === toMSP) {
            throw new Error('Cannot transfer to the same account');
        }

        const value = this._amount(amount);
        const sender = await this._balance(ctx, fromMSP);

        if (sender < value) {
            throw new Error('Insufficient IDC balance');
        }

        const receiver = await this._balance(ctx, toMSP);

        await this._setBalance(ctx, fromMSP, sender - value);
        await this._setBalance(ctx, toMSP, receiver + value);

        return `Transferred ${value} IDC from ${fromMSP} to ${toMSP}`;
    }

    async Approve(ctx, ownerMSP, spenderMSP, amount) {
        if (this._msp(ctx) !== ownerMSP) {
            throw new Error('Only the owner can approve an allowance');
        }

        const value = this._amount(amount);
        await ctx.stub.putState(
            `idc:allowance:${ownerMSP}:${spenderMSP}`,
            Buffer.from(value.toString())
        );

        return `Approved ${value} IDC for ${spenderMSP}`;
    }

    async Allowance(ctx, ownerMSP, spenderMSP) {
        const data = await ctx.stub.getState(
            `idc:allowance:${ownerMSP}:${spenderMSP}`
        );
        return data.length ? data.toString() : '0';
    }

    async TransferFrom(ctx, spenderMSP, ownerMSP, toMSP, amount) {
        if (this._msp(ctx) !== spenderMSP) {
            throw new Error('Caller is not the approved spender');
        }

        const value = this._amount(amount);
        const allowanceKey = `idc:allowance:${ownerMSP}:${spenderMSP}`;
        const allowanceData = await ctx.stub.getState(allowanceKey);
        const allowance = allowanceData.length
            ? BigInt(allowanceData.toString())
            : 0n;

        if (allowance < value) {
            throw new Error('Insufficient IDC allowance');
        }

        const ownerBalance = await this._balance(ctx, ownerMSP);
        if (ownerBalance < value) {
            throw new Error('Insufficient IDC balance');
        }

        const receiverBalance = await this._balance(ctx, toMSP);

        await this._setBalance(ctx, ownerMSP, ownerBalance - value);
        await this._setBalance(ctx, toMSP, receiverBalance + value);
        await ctx.stub.putState(
            allowanceKey,
            Buffer.from((allowance - value).toString())
        );

        return `Transferred ${value} IDC using allowance`;
    }

    async Burn(ctx, accountMSP, amount) {
        if (this._msp(ctx) !== accountMSP) {
            throw new Error('Can only burn your own IDC');
        }

        const value = this._amount(amount);
        const balance = await this._balance(ctx, accountMSP);

        if (balance < value) {
            throw new Error('Insufficient IDC balance to burn');
        }

        const supply = await this._supply(ctx);
        await this._setBalance(ctx, accountMSP, balance - value);
        await ctx.stub.putState(
            'idc:totalSupply',
            Buffer.from((supply - value).toString())
        );

        return `Burned ${value} IDC`;
    }

    async TotalSupply(ctx) {
        return (await this._supply(ctx)).toString();
    }
}

module.exports = IDCContract;
