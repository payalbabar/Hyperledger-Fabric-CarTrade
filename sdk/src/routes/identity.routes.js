'use strict';

const express = require('express');
const router = express.Router();

const {
    enrollAdmin,
    registerAndEnrollUser
} = require('../services/identity.service');

// Register and enroll a user identity
router.post('/register', async (req, res) => {
    try {
        const {
            orgName,
            adminIdentity,
            userID,
            userSecret,
            role,
            affiliation
        } = req.body;

        if (!orgName || !adminIdentity || !userID || !role) {
            return res.status(400).json({
                success: false,
                error: 'orgName, adminIdentity, userID and role are required'
            });
        }

        const result = await registerAndEnrollUser({
            orgName,
            adminIdentity,
            userID,
            userSecret,
            role,
            affiliation
        });

        return res.status(201).json({
            success: true,
            message: 'Identity registered and enrolled successfully',
            identity: result
        });
    } catch (error) {
        console.error('Identity registration error:', error.message);

        return res.status(400).json({
            success: false,
            error: error.message
        });
    }
});

// Enroll an organization admin
router.post('/enroll', async (req, res) => {
    try {
        const {
            orgName,
            enrollmentID,
            enrollmentSecret
        } = req.body;

        if (!orgName || !enrollmentID || !enrollmentSecret) {
            return res.status(400).json({
                success: false,
                error: 'orgName, enrollmentID and enrollmentSecret are required'
            });
        }

        const identityLabel = await enrollAdmin(
            orgName,
            enrollmentID,
            enrollmentSecret
        );

        return res.json({
            success: true,
            message: 'Identity enrollment completed',
            identityLabel
        });
    } catch (error) {
        console.error('Identity enrollment error:', error.message);

        return res.status(400).json({
            success: false,
            error: error.message
        });
    }
});

module.exports = router;
