'use strict';

const { connectToFabric } = require('../src/services/fabric.service');

async function main() {
    let connection;

    try {
        console.log('Connecting to Hyperledger Fabric...');

        connection = await connectToFabric();

        console.log('Gateway connected successfully.');

        const vehicle = await connection.contract.evaluateTransaction(
            'ReadVehicle',
            'CAR001'
        );

        console.log('Vehicle query successful!');
        const vehicleData = JSON.parse(Buffer.from(vehicle).toString('utf8'));
        console.log(JSON.stringify(vehicleData, null, 2));

    } catch (error) {
        console.error('Fabric test failed:', error.message);
        process.exitCode = 1;

    } finally {
        if (connection) {
            connection.disconnect();
        }
    }
}

main();
