# CarTrade System Architecture

```mermaid
flowchart TD
    UI[Frontend] --> API[Node.js / Express REST API]
    API --> GW[Hyperledger Fabric Gateway]
    GW --> O1[Org1 Peer]
    GW --> O2[Org2 Peer]
    GW --> O3[Org3 Peer]
    O1 --> CH[Procurement Channel]
    O2 --> CH
    O3 --> CH
    CH --> PC[Procurement Chaincode]
    CH --> IDC[IDC Token Chaincode]
    PC --> PDC[Private Data Collection]
    PDC --> MEMBERS[Org1MSP and Org2MSP only]
    PC --> HIST[Public Equipment History]

```
