'use strict';

const { Contract } = require('fabric-contract-api');

class VehicleContract extends Contract {

    async CreateVehicle(ctx, vehicleId, make, model, owner) {
        const existing = await ctx.stub.getState(vehicleId);

        if (existing && existing.length > 0) {
            throw new Error(`Vehicle ${vehicleId} already exists`);
        }

        const vehicle = {
            vehicleId,
            make,
            model,
            owner
        };

        await ctx.stub.putState(
            vehicleId,
            Buffer.from(JSON.stringify(vehicle))
        );

        return JSON.stringify(vehicle);
    }

    async ReadVehicle(ctx, vehicleId) {
        const data = await ctx.stub.getState(vehicleId);

        if (!data || data.length === 0) {
            throw new Error(`Vehicle ${vehicleId} does not exist`);
        }

        return data.toString();
    }

    async GetAllVehicles(ctx) {
        const iterator = await ctx.stub.getStateByRange('', '');
        const vehicles = [];

        try {
            while (true) {
                const result = await iterator.next();
                if (result.done) break;

                const value = result.value && result.value.value;
                if (!value || value.length === 0) continue;

                try {
                    const record = JSON.parse(value.toString('utf8'));
                    if (
                        record &&
                        typeof record.vehicleId === 'string' &&
                        typeof record.make === 'string' &&
                        typeof record.model === 'string' &&
                        typeof record.owner === 'string'
                    ) {
                        vehicles.push(record);
                    }
                } catch (_) {
                    // Ignore ledger entries that are not vehicle records.
                }
            }
        } finally {
            await iterator.close();
        }

        return JSON.stringify(vehicles);
    }

    async CreatePrivateDeal(ctx, vehicleId) {
        const mspId = ctx.clientIdentity.getMSPID();

        if (!['Org1MSP', 'Org2MSP'].includes(mspId)) {
            throw new Error('Access denied: Only Dealer and Buyer can create private deals');
        }

        const vehicle = await ctx.stub.getState(vehicleId);

        if (!vehicle || vehicle.length === 0) {
            throw new Error(`Vehicle ${vehicleId} does not exist`);
        }

        const transientData = ctx.stub.getTransient();
        const dealBytes = transientData.get('deal');

        if (!dealBytes) {
            throw new Error('Private deal data missing from transient data');
        }

        const deal = JSON.parse(dealBytes.toString());

        const { originalPrice, discount, finalPrice } = deal;

        if (
            !Number.isSafeInteger(originalPrice) ||
            !Number.isSafeInteger(discount) ||
            !Number.isSafeInteger(finalPrice) ||
            originalPrice <= 0 ||
            discount < 0 ||
            discount > originalPrice ||
            finalPrice !== originalPrice - discount
        ) {
            throw new Error('Invalid deal prices');
        }

        const privateDeal = {
            vehicleId,
            originalPrice,
            discount,
            finalPrice
        };

        await ctx.stub.putPrivateData(
            'DealerBuyerPrivateCollection',
            vehicleId,
            Buffer.from(JSON.stringify(privateDeal))
        );

        return 'Private deal saved successfully';
    }


    async PurchaseVehicle(ctx, vehicleId, buyerMSP, dealerMSP) {
        const callerMSP = ctx.clientIdentity.getMSPID();

        if (callerMSP !== buyerMSP) {
            throw new Error('Access denied: caller must be the buyer');
        }

        if (!['Org1MSP', 'Org2MSP'].includes(buyerMSP) ||
            !['Org1MSP', 'Org2MSP'].includes(dealerMSP) ||
            buyerMSP === dealerMSP) {
            throw new Error('Invalid buyer/dealer organization mapping');
        }

        const vehicleBytes = await ctx.stub.getState(vehicleId);
        if (!vehicleBytes || vehicleBytes.length === 0) {
            throw new Error(`Vehicle ${vehicleId} does not exist`);
        }

        const vehicle = JSON.parse(vehicleBytes.toString());

        if (vehicle.status === 'SOLD') {
            throw new Error(`Vehicle ${vehicleId} has already been sold`);
        }

        const dealBytes = await ctx.stub.getPrivateData(
            'DealerBuyerPrivateCollection',
            vehicleId
        );

        if (!dealBytes || dealBytes.length === 0) {
            throw new Error('Private deal not found');
        }

        const deal = JSON.parse(dealBytes.toString());
        const price = deal.finalPrice;

        if (!Number.isSafeInteger(price) || price <= 0) {
            throw new Error('Invalid private deal final price');
        }

        // Transfer AUTO on the same channel and transaction.
        const transferResponse = await ctx.stub.invokeChaincode(
            'erc20',
            ['Transfer', buyerMSP, dealerMSP, String(price)],
            'mychannel'
        );

        if (!transferResponse || transferResponse.status !== 200) {
            const message = transferResponse && transferResponse.message
                ? transferResponse.message
                : 'ERC-20 transfer failed';
            throw new Error(message);
        }

        vehicle.owner = buyerMSP;
        vehicle.status = 'SOLD';
        vehicle.purchasedBy = buyerMSP;
        vehicle.soldTo = buyerMSP;
        vehicle.soldBy = dealerMSP;
        vehicle.purchasePrice = price;

        await ctx.stub.putState(
            vehicleId,
            Buffer.from(JSON.stringify(vehicle))
        );

        return JSON.stringify({
            success: true,
            vehicleId,
            buyerMSP,
            dealerMSP,
            amountPaid: price,
            status: 'SOLD'
        });
    }

    async ReadPrivateDeal(ctx, vehicleId) {
        const mspId = ctx.clientIdentity.getMSPID();

        if (!['Org1MSP', 'Org2MSP'].includes(mspId)) {
            throw new Error('Access denied: You are not a collection member');
        }

        const data = await ctx.stub.getPrivateData(
            'DealerBuyerPrivateCollection',
            vehicleId
        );

        if (!data || data.length === 0) {
            throw new Error('Private deal not found');
        }

        return data.toString();
    }
}

module.exports = VehicleContract;
