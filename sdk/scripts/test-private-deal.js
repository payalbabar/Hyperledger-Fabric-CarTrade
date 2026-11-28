'use strict';

const { connectToFabric } = require('../src/services/fabric.service');

async function main() {
    let connection;

    try {
        console.log('Connecting to Hyperledger Fabric...');
        connection = await connectToFabric();
        console.log('Gateway connected successfully.');

        const deal = {
            originalPrice: 1000000,
            discount: 50000,
            finalPrice: 950000
        };

        console.log('\nCreating private deal for CAR001...');

        const proposal = connection.contract.newProposal('CreatePrivateDeal', {
            arguments: ['CAR001'],
            transientData: {
                deal: Buffer.from(JSON.stringify(deal))
            }
        });

        const transaction = await proposal.endorse();
        const commit = await transaction.submit();
        const status = await commit.getStatus();

        if (!status.successful) {
            throw new Error(`Transaction commit failed. Transaction ID: ${status.transactionId}`);
        }

        console.log('Private deal created successfully!');
        console.log('Transaction ID:', status.transactionId);

        console.log('\nReading private deal...');

        const result = await connection.contract.evaluateTransaction(
            'ReadPrivateDeal',
            'CAR001'
        );

        console.log('Private deal retrieved successfully!');
        console.log(JSON.stringify(JSON.parse(Buffer.from(result).toString('utf8')), null, 2));

    } catch (error) {
        console.error('\nPrivate deal test failed:', error.message);
        process.exitCode = 1;
    } finally {
        if (connection) {
            connection.disconnect();
        }
    }
}

main();
