'use strict';

const express = require('express');
const { connectToProcurement } = require('../services/procurement.service');

const router = express.Router();

function decodeResult(result) {
    return JSON.parse(Buffer.from(result).toString('utf8'));
}

async function readTransaction(res, transaction, ...args) {
    let fabric;

    try {
        fabric = await connectToProcurement();

        const result = await fabric.contract.evaluateTransaction(
            transaction,
            ...args
        );

        return res.json({
            success: true,
            data: decodeResult(result)
        });
    } catch (error) {
        console.error(`Procurement API ${transaction} failed:`, error.message);

        const notFound = /not found|does not exist/i.test(error.message);

        return res.status(notFound ? 404 : 500).json({
            success: false,
            error: error.message
        });
    } finally {
        if (fabric) fabric.disconnect();
    }
}

// List public equipment records.
router.get('/equipment', async (req, res) => {
    return readTransaction(res, 'GetAllEquipment');
});

// Read one public equipment record.
router.get('/equipment/:equipmentId', async (req, res) => {
    return readTransaction(
        res,
        'ReadEquipment',
        req.params.equipmentId
    );
});

// Read public purchase-order details.
router.get('/purchase-orders/:purchaseOrderId', async (req, res) => {
    return readTransaction(
        res,
        'ReadPurchaseOrder',
        req.params.purchaseOrderId
    );
});

// Read the public ledger history for an equipment key.
router.get('/equipment/:equipmentId/history', async (req, res) => {
    return readTransaction(
        res,
        'GetEquipmentHistory',
        req.params.equipmentId
    );
});

// Read private agreement using the Org1 service identity.
// Fabric collection/chaincode policies still enforce access.
router.get('/private-agreements/:equipmentId', async (req, res) => {
    return readTransaction(
        res,
        'ReadPrivateAgreement',
        req.params.equipmentId
    );
});

// Read the public hash commitment without exposing private price fields.
router.get('/private-agreements/:equipmentId/hash', async (req, res) => {
    return readTransaction(
        res,
        'GetCommercialAgreementHash',
        req.params.equipmentId
    );
});

module.exports = router;
