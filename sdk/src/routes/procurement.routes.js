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

// Protect private agreement reads with organization-specific API keys.
// Configure both keys through environment variables before enabling access.
function requirePrivateAgreementAccess(req, res, next) {
    const org1Key = process.env.PRIVATE_AGREEMENT_ORG1_KEY;
    const org2Key = process.env.PRIVATE_AGREEMENT_ORG2_KEY;

    if (!org1Key || !org2Key) {
        return res.status(503).json({
            success: false,
            error: 'Private agreement access is not configured'
        });
    }

    const authorization = req.get('authorization') || '';
    const match = authorization.match(/^Bearer\s+(.+)$/i);

    if (!match) {
        return res.status(401).json({
            success: false,
            error: 'Bearer token required'
        });
    }

    const token = match[1];

    if (token !== org1Key && token !== org2Key) {
        return res.status(403).json({
            success: false,
            error: 'Access denied'
        });
    }

    next();
}

router.get(
    '/private-agreements/:equipmentId',
    requirePrivateAgreementAccess,
    async (req, res) => {
        return readTransaction(
            res,
            'ReadPrivateAgreement',
            req.params.equipmentId
        );
    }
);

// Read the public hash commitment without exposing private price fields.
router.get('/private-agreements/:equipmentId/hash', async (req, res) => {
    return readTransaction(
        res,
        'GetCommercialAgreementHash',
        req.params.equipmentId
    );
});

module.exports = router;
