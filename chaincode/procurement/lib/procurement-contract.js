'use strict';

const { Contract } = require('fabric-contract-api');

class ProcurementContract extends Contract {
    _msp(ctx) {
        return ctx.clientIdentity.getMSPID();
    }

    async _read(ctx, key) {
        const data = await ctx.stub.getState(key);
        if (!data || data.length === 0) {
            throw new Error(`Record ${key} does not exist`);
        }
        return JSON.parse(data.toString());
    }

    async _save(ctx, key, value) {
        await ctx.stub.putState(key, Buffer.from(JSON.stringify(value)));
    }

    async RegisterEquipment(ctx, equipmentId, name, manufacturer, serialNumber, year) {
        if (this._msp(ctx) !== 'Org1MSP') {
            throw new Error('Only Org1MSP supplier can register equipment');
        }

        if (!equipmentId || !name || !manufacturer || !serialNumber) {
            throw new Error('Required equipment fields are missing');
        }

        if (!/^[0-9]{4}$/.test(String(year)) || Number(year) < 1900) {
            throw new Error('Invalid manufacturing year');
        }

        const existing = await ctx.stub.getState(equipmentId);
        if (existing && existing.length > 0) {
            throw new Error(`Equipment ${equipmentId} already exists`);
        }

        const equipment = {
            type: 'EQUIPMENT',
            equipmentId,
            name,
            manufacturer,
            serialNumber,
            year: Number(year),
            owner: 'Org1MSP',
            status: 'REGISTERED'
        };

        await this._save(ctx, equipmentId, equipment);
        return JSON.stringify(equipment);
    }

    async ReadEquipment(ctx, equipmentId) {
        return JSON.stringify(await this._read(ctx, equipmentId));
    }

    async CreatePurchaseOrder(ctx, equipmentId, purchaseOrderId) {
        if (this._msp(ctx) !== 'Org2MSP') {
            throw new Error('Only Org2MSP manufacturer can create purchase orders');
        }

        const equipment = await this._read(ctx, equipmentId);
        if (!['REGISTERED', 'TERMS_AGREED'].includes(equipment.status)) {
            throw new Error('Equipment is not available for a purchase order');
        }

        if (!purchaseOrderId) {
            throw new Error('Purchase order ID is required');
        }

        const poKey = `po:${purchaseOrderId}`;
        const existing = await ctx.stub.getState(poKey);
        if (existing && existing.length > 0) {
            throw new Error(`Purchase order ${purchaseOrderId} already exists`);
        }

        const po = {
            type: 'PURCHASE_ORDER',
            purchaseOrderId,
            equipmentId,
            buyerMSP: 'Org2MSP',
            supplierMSP: 'Org1MSP',
            status: 'CREATED'
        };

        await this._save(ctx, poKey, po);
        return JSON.stringify(po);
    }

    async ReadPurchaseOrder(ctx, purchaseOrderId) {
        return JSON.stringify(
            await this._read(ctx, `po:${purchaseOrderId}`)
        );
    }

    async SetPrivateAgreement(ctx, equipmentId) {
        const msp = this._msp(ctx);
        if (!['Org1MSP', 'Org2MSP'].includes(msp)) {
            throw new Error('Only Org1MSP and Org2MSP may write private agreements');
        }

        await this._read(ctx, equipmentId);

        const transient = ctx.stub.getTransient();
        const dealBytes = transient.get('deal');

        if (!dealBytes) {
            throw new Error('Agreement must be supplied through transient data');
        }

        let deal;
        try {
            deal = JSON.parse(dealBytes.toString());
        } catch {
            throw new Error('Invalid agreement data');
        }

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
            throw new Error('Invalid agreement prices');
        }

        const privateAgreement = {
            equipmentId,
            currency: 'INR',
            originalPrice,
            discount,
            finalPrice
        };

        await ctx.stub.putPrivateData(
            'collectionCommercialAgreement',
            equipmentId,
            Buffer.from(JSON.stringify(privateAgreement))
        );

        return 'Private agreement saved';
    }

    async ReadPrivateAgreement(ctx, equipmentId) {
        if (!['Org1MSP', 'Org2MSP'].includes(this._msp(ctx))) {
            throw new Error('Access denied: organization is not authorized');
        }

        const data = await ctx.stub.getPrivateData(
            'collectionCommercialAgreement',
            equipmentId
        );

        if (!data || data.length === 0) {
            throw new Error('Private agreement not found');
        }

        return data.toString();
    }

    async DispatchEquipment(ctx, equipmentId, purchaseOrderId) {
        if (this._msp(ctx) !== 'Org1MSP') {
            throw new Error('Only Org1MSP supplier can dispatch equipment');
        }

        const equipment = await this._read(ctx, equipmentId);
        const poKey = `po:${purchaseOrderId}`;
        const po = await this._read(ctx, poKey);

        if (po.equipmentId !== equipmentId) {
            throw new Error('Purchase order does not match equipment');
        }
        if (po.status !== 'CREATED' || equipment.status !== 'TERMS_AGREED') {
            throw new Error('Purchase order or equipment is not dispatchable; agree commercial terms first');
        }

        equipment.status = 'DISPATCHED';
        po.status = 'DISPATCHED';

        await this._save(ctx, equipmentId, equipment);
        await this._save(ctx, poKey, po);

        return JSON.stringify({ equipment, purchaseOrder: po });
    }

    async RecordInspection(ctx, equipmentId, approved, remarks) {
        if (this._msp(ctx) !== 'Org3MSP') {
            throw new Error('Only Org3MSP QA can record an inspection');
        }

        const equipment = await this._read(ctx, equipmentId);

        if (equipment.status !== 'DISPATCHED') {
            throw new Error('Inspection is allowed only after dispatch');
        }

        if (!['true', 'false'].includes(String(approved))) {
            throw new Error('Inspection approval must be true or false');
        }

        const inspection = {
            type: 'INSPECTION',
            equipmentId,
            inspectorMSP: 'Org3MSP',
            approved: String(approved) === 'true',
            remarks: String(remarks || ''),
            timestamp: (await ctx.stub.getTxTimestamp()).seconds.toString()
        };

        equipment.inspectionStatus = inspection.approved ? 'APPROVED' : 'REJECTED';
        equipment.status = inspection.approved ? 'INSPECTION_APPROVED' : 'REJECTED';

        await this._save(ctx, equipmentId, equipment);
        await this._save(ctx, `inspection:${equipmentId}`, inspection);

        return JSON.stringify(inspection);
    }

    async ReadInspection(ctx, equipmentId) {
        return JSON.stringify(
            await this._read(ctx, `inspection:${equipmentId}`)
        );
    }

    async PayEquipment(ctx, equipmentId, purchaseOrderId) {
        if (this._msp(ctx) !== 'Org2MSP') {
            throw new Error('[FORBIDDEN] Only Org2MSP may pay for equipment');
        }

        const equipment = await this._read(ctx, equipmentId);
        const poKey = `po:${purchaseOrderId}`;
        const po = await this._read(ctx, poKey);

        if (po.equipmentId !== equipmentId) {
            throw new Error('[BAD_REQUEST] Purchase order does not match equipment');
        }

        if (
            equipment.status !== 'INSPECTION_APPROVED' ||
            equipment.inspectionStatus !== 'APPROVED'
        ) {
            throw new Error('[INVALID_STATE] Payment requires approved inspection');
        }

        if (po.status === 'PAID' || equipment.paymentStatus === 'PAID') {
            throw new Error('[CONFLICT] Payment has already been settled');
        }

        const agreementBytes = await ctx.stub.getPrivateData(
            'collectionCommercialAgreement',
            equipmentId
        );

        if (!agreementBytes || agreementBytes.length === 0) {
            throw new Error('[NOT_FOUND] Private agreement not found');
        }

        let agreement;
        try {
            agreement = JSON.parse(agreementBytes.toString());
        } catch {
            throw new Error('[BAD_REQUEST] Invalid private agreement');
        }

        const amount = agreement.finalPrice;
        if (!Number.isSafeInteger(amount) || amount <= 0) {
            throw new Error('[BAD_REQUEST] Invalid private settlement terms');
        }

        const result = await ctx.stub.invokeChaincode(
            'idc',
            ['Transfer', 'Org2MSP', 'Org1MSP', String(amount)],
            ctx.stub.getChannelID()
        );

        if (!result || result.status !== 200) {
            throw new Error('[INSUFFICIENT_FUNDS] IDC payment failed');
        }

        equipment.paymentStatus = 'PAID';
        equipment.purchaseOrderId = purchaseOrderId;
        po.status = 'PAID';
        po.currency = 'IDC';

        // Do not write the private price into public world state or response.
        await this._save(ctx, equipmentId, equipment);
        await this._save(ctx, poKey, po);

        return JSON.stringify({
            success: true,
            equipmentId,
            purchaseOrderId,
            paymentStatus: 'PAID',
            currency: 'IDC'
        });
    }

    async TransferOwnership(ctx, equipmentId, purchaseOrderId) {
        if (this._msp(ctx) !== 'Org1MSP') {
            throw new Error('[FORBIDDEN] Only Org1MSP may transfer ownership');
        }

        const equipment = await this._read(ctx, equipmentId);
        const po = await this._read(ctx, `po:${purchaseOrderId}`);

        if (po.equipmentId !== equipmentId) {
            throw new Error('[BAD_REQUEST] Purchase order does not match equipment');
        }

        if (equipment.paymentStatus !== 'PAID' || po.status !== 'PAID') {
            throw new Error('[INVALID_STATE] Ownership transfer requires payment');
        }

        if (equipment.owner === 'Org2MSP' ||
            equipment.status === 'OWNERSHIP_TRANSFERRED') {
            throw new Error('[CONFLICT] Ownership has already been transferred');
        }

        equipment.owner = 'Org2MSP';
        equipment.status = 'OWNERSHIP_TRANSFERRED';

        await this._save(ctx, equipmentId, equipment);

        return JSON.stringify({
            success: true,
            equipmentId,
            purchaseOrderId,
            owner: equipment.owner,
            status: equipment.status
        });
    }

    // Compatibility wrapper for clients using the previous function name.
    // Payment and ownership transfer are now separate transactions.
    async SettlePayment(ctx, equipmentId, purchaseOrderId) {
        return this.PayEquipment(ctx, equipmentId, purchaseOrderId);
    }


    // Compatibility-friendly public read alias.
    async GetEquipment(ctx, equipmentId) {
        return JSON.stringify(await this._read(ctx, equipmentId));
    }

    // Explicit commercial-terms transaction. Agreement values arrive only
    // through transient data and remain in the private collection.
    async AgreeCommercialTerms(ctx, equipmentId) {
        const equipment = await this._read(ctx, equipmentId);
        if (equipment.status !== 'REGISTERED' &&
            equipment.status !== 'PO_CREATED') {
            throw new Error('Commercial terms cannot be agreed in the current state');
        }

        const result = await this.SetPrivateAgreement(ctx, equipmentId);
        equipment.status = 'TERMS_AGREED';
        await this._save(ctx, equipmentId, equipment);

        return JSON.stringify({
            success: true,
            equipmentId,
            status: equipment.status,
            message: result
        });
    }

    // Required assignment name; retain RecordInspection for compatibility.
    async InspectEquipment(ctx, equipmentId, approved, remarks) {
        return this.RecordInspection(ctx, equipmentId, approved, remarks);
    }

    // Required assignment name; only collection members can read the agreement.
    async ReadCommercialAgreement(ctx, equipmentId) {
        return this.ReadPrivateAgreement(ctx, equipmentId);
    }

    // Return a SHA-256 commitment only; never return private price fields.
    async GetCommercialAgreementHash(ctx, equipmentId) {
        const crypto = require('crypto');
        const data = await ctx.stub.getPrivateData(
            'collectionCommercialAgreement',
            equipmentId
        );

        if (!data || data.length === 0) {
            throw new Error('Private agreement not found');
        }

        const digest = crypto.createHash('sha256')
            .update(data)
            .digest('hex');

        return JSON.stringify({ equipmentId, agreementHash: digest });
    }

    async GetAllEquipment(ctx) {
        const iterator = await ctx.stub.getStateByRange('', '');
        const results = [];

        try {
            while (true) {
                const item = await iterator.next();
                if (item.value && item.value.value) {
                    try {
                        const record = JSON.parse(item.value.value.toString());
                        if (record.type === 'EQUIPMENT') {
                            results.push(record);
                        }
                    } catch {
                        // Ignore unrelated non-JSON state.
                    }
                }

                if (item.done) break;
            }
        } finally {
            await iterator.close();
        }

        return JSON.stringify(results);
    }

    async GetEquipmentHistory(ctx, equipmentId) {
        const iterator = await ctx.stub.getHistoryForKey(equipmentId);
        const history = [];

        try {
            while (true) {
                const item = await iterator.next();
                if (item.value) {
                    history.push({
                        txId: item.value.txId,
                        timestamp: item.value.timestamp,
                        isDelete: item.value.isDelete,
                        value: item.value.isDelete
                            ? null
                            : JSON.parse(item.value.value.toString())
                    });
                }

                if (item.done) break;
            }
        } finally {
            await iterator.close();
        }

        return JSON.stringify(history);
    }
}

module.exports = ProcurementContract;
