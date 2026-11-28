# CarTrade - Hyperledger Fabric Procurement System

## Project Overview
Blockchain-based equipment procurement using Hyperledger Fabric, Node.js, and Express.

## Organizations
- Org1MSP: Equipment registration, dispatch, and ownership transfer.
- Org2MSP: Purchase orders and IDC payments.
- Org3MSP: Equipment inspection and quality approval.

## Equipment Details
- Equipment ID: EQ001
- Equipment: CNC Milling Machine
- Manufacturer: Siemens
- Serial Number: CNC20260001
- Year: 2026
- Purchase Order: PO001

## Commercial Agreement
- Original price: INR 2,500,000
- Discount: INR 200,000
- Final price: INR 2,300,000
- Private data collection: collectionCommercialAgreement

## IDC Payment
- Conversion: 1 IDC = INR 1
- Org2 payment to Org1: 2,300,000 IDC
- Final Org1 balance: 2,300,000 IDC
- Final Org2 balance: 700,000 IDC

## Completed Workflow
1. Register equipment.
2. Create purchase order.
3. Agree on private commercial terms.
4. Dispatch equipment.
5. Record Org3 inspection approval.
6. Pay using IDC.
7. Transfer ownership to Org2.

## Final Equipment State
- Owner: Org2MSP
- Status: OWNERSHIP_TRANSFERRED
- Inspection: APPROVED
- Payment: PAID

## REST API
Start the API from the project root:
node sdk/src/server.js

Base URL: http://localhost:3000

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/health | Health check |
| GET | /api/procurement/equipment | List equipment |
| GET | /api/procurement/equipment/EQ001 | Read equipment |
| GET | /api/procurement/purchase-orders/PO001 | Read purchase order |
| GET | /api/procurement/equipment/EQ001/history | Equipment history |
| GET | /api/procurement/private-agreements/EQ001 | Read private agreement |
| GET | /api/procurement/private-agreements/EQ001/hash | Agreement hash |

## Negative Unit Tests
Run from the sdk directory using npm test.
Ten negative unit tests passed; see evidence/negative-tests.txt.
These tests use a mocked Fabric context and are not live-network integration tests.

## Project Directories
- chaincode/: IDC and procurement smart contracts.
- collections/: Private data collection configuration.
- sdk/: Fabric Gateway scripts and REST API.
- frontend/: User interface.
- tests/: Negative unit tests.
- evidence/: Test output evidence.

## Security
Protect private-agreement endpoints with authentication and authorization before production deployment. Never commit private keys or credentials.

## Warning
The existing ledger contains completed transactions. Do not rerun initialization or payment scripts unless intentionally resetting the test environment.
