'use strict';

require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

const express = require('express');
const cors = require('cors');
const { connectToFabric } = require('./services/fabric.service');
const identityRoutes = require('./routes/identity.routes');
const { connectToERC20 } = require('./services/erc20.service');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use('/api/identity', identityRoutes);
app.use('/api/procurement', require('./routes/procurement.routes'));

// Home API
app.get('/', (req, res) => {
    res.json({
        message: 'CarTrade Backend API is running!',
        status: 'success'
    });
});

// Health API
app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        service: 'CarTrade API'
    });
});

// Read vehicle details from Hyperledger Fabric
app.get('/api/vehicles', async (req, res) => {
  let fabric;
  try {
    fabric = await connectToFabric();
    const result = await fabric.contract.evaluateTransaction('GetAllVehicles');
    const vehicles = JSON.parse(Buffer.from(result).toString('utf8'));

    if (!Array.isArray(vehicles)) {
      throw new Error('Unexpected response from Fabric GetAllVehicles');
    }

    res.json({ success: true, count: vehicles.length, vehicles });
  } catch (error) {
    console.error('Vehicle list API error:', error.message);
    res.status(500).json({ success: false, error: error.message });
  } finally {
    if (fabric) fabric.disconnect();
  }
});

app.get('/api/vehicles/:vehicleId', async (req, res) => {
    let fabric;

    try {
        const { vehicleId } = req.params;

        fabric = await connectToFabric();

        const result = await fabric.contract.evaluateTransaction(
            'ReadVehicle',
            vehicleId
        );

        console.log('RESULT TYPE:', typeof result);
        console.log('RESULT BUFFER:', Buffer.isBuffer(result));
        console.log('RESULT RAW:', Buffer.from(result).toString('utf8'));

        const vehicleData = JSON.parse(
            Buffer.from(result).toString('utf8')
        );

        res.json({
            success: true,
            vehicle: vehicleData
        });

    } catch (error) {
        console.error('Vehicle API error:', error.message);

        res.status(500).json({
            success: false,
            error: error.message
        });

    } finally {
        if (fabric) {
            fabric.disconnect();
        }
    }
});


// Create a private deal using transient data
app.post('/api/private-deals/:vehicleId', async (req, res) => {
    let fabric;
    try {
        const { vehicleId } = req.params;
        const { originalPrice, discount, finalPrice } = req.body;

        if (
            !Number.isSafeInteger(originalPrice) ||
            !Number.isSafeInteger(discount) ||
            !Number.isSafeInteger(finalPrice) ||
            originalPrice <= 0 ||
            discount < 0 ||
            discount > originalPrice ||
            finalPrice !== originalPrice - discount
        ) {
            return res.status(400).json({
                success: false,
                error: 'Invalid deal prices'
            });
        }

        fabric = await connectToFabric();

        const transaction = fabric.contract.createTransaction('CreatePrivateDeal');
        transaction.setTransient({
            deal: Buffer.from(JSON.stringify({
                originalPrice,
                discount,
                finalPrice
            }))
        });

        const result = await transaction.submit(vehicleId);

        res.json({
            success: true,
            message: Buffer.from(result).toString('utf8') || 'Private deal submitted'
        });
    } catch (error) {
        console.error('Create private deal API error:', error.message);
        res.status(500).json({ success: false, error: error.message });
    } finally {
        if (fabric) fabric.disconnect();
    }
});

// Read a private deal
app.get('/api/private-deals/:vehicleId', async (req, res) => {
    let fabric;
    try {
        fabric = await connectToFabric();

        const result = await fabric.contract.evaluateTransaction(
            'ReadPrivateDeal',
            req.params.vehicleId
        );

        res.json({
            success: true,
            deal: JSON.parse(Buffer.from(result).toString('utf8'))
        });
    } catch (error) {
        console.error('Read private deal API error:', error.message);
        res.status(500).json({ success: false, error: error.message });
    } finally {
        if (fabric) fabric.disconnect();
    }
});



// Get AutoCoin balance
app.get('/api/erc20/balance/:mspId', async (req, res) => {
    let fabric;

    try {
        const { mspId } = req.params;

        if (!['Org1MSP', 'Org2MSP', 'Org3MSP'].includes(mspId)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid organization MSP ID'
            });
        }

        fabric = await connectToERC20();

        const result = await fabric.contract.evaluateTransaction(
            'BalanceOf',
            mspId
        );

        res.json({
            success: true,
            mspId,
            balance: Array.from(result).map(b => String.fromCharCode(b)).join('')
        });
    } catch (error) {
        console.error('ERC20 balance API error:', error.message);
        res.status(500).json({
            success: false,
            error: error.message
        });
    } finally {
        if (fabric) await fabric.disconnect();
    }
});

// Get total AutoCoin supply
app.get('/api/erc20/total-supply', async (req, res) => {
    let fabric;

    try {
        fabric = await connectToERC20();

        const result = await fabric.contract.evaluateTransaction(
            'TotalSupply'
        );
console.log('Result type:', result.constructor.name);
console.log('Is Buffer:', Buffer.isBuffer(result));
console.log('Raw result:', result);
console.log('Array result:', Array.from(result));
console.log('Decoded result:', Buffer.from(result).toString('utf8'));

        res.json({
            success: true,
            totalSupply: JSON.parse(Buffer.from(result).toString('utf8'))
        });
    } catch (error) {
        console.error('ERC20 total supply API error:', error.message);
        res.status(500).json({
            success: false,
            error: error.message
        });
    } finally {
        if (fabric) await fabric.disconnect();
    }
});

app.post('/api/vehicles/:vehicleId/purchase', async (req, res) => {
    let fabric;

    try {
        const { vehicleId } = req.params;
        const { dealerMSP } = req.body || {};
        const buyerMSP = 'Org1MSP';

        if (!vehicleId ||
            !['Org1MSP', 'Org2MSP'].includes(dealerMSP) ||
            dealerMSP === buyerMSP) {
            return res.status(400).json({
                success: false,
                error: 'Valid vehicleId and dealerMSP are required'
            });
        }

        fabric = await connectToFabric();

        const result = await fabric.contract.submitTransaction(
            'PurchaseVehicle',
            vehicleId,
            buyerMSP,
            dealerMSP
        );

        return res.json({
            success: true,
            result: JSON.parse(Buffer.from(result).toString('utf8'))
        });
    } catch (error) {
        console.error('Vehicle purchase failed:', error.message);

        return res.status(500).json({
            success: false,
            error: error.message
        });
    } finally {
        if (fabric) {
            try {
                await fabric.disconnect();
            } catch (e) {
                console.error('Gateway disconnect failed:', e.message);
            }
        }
    }
});

app.listen(PORT, () => {
    console.log(`CarTrade API running at http://localhost:${PORT}`);
});
