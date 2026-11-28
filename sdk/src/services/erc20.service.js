'use strict';

const { connectToFabric } = require('./fabric.service');

async function connectToERC20() {
    const fabric = await connectToFabric();

    return {
        ...fabric,
        contract: fabric.network.getContract('erc20')
    };
}

module.exports = { connectToERC20 };
