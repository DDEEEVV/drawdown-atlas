// Dates identify public milestones. Year-only entries never receive an invented day.
const halvings=['2012-11-28','2016-07-09','2020-05-11','2024-04-20']
const events=[
  ['2009-01-03','BTC','Bitcoin genesis','Network','Bitcoin introduced a shared record of peer-to-peer payments. Its issuance schedule gives miners a declining block subsidy alongside transaction fees.','https://help.blockstream.com/education/glossary/genesis-block'],
  ['2012','XRP','XRP Ledger','Network','A built-in exchange lets users place orders and exchange issued assets directly on the ledger. Applications can use the native order book for payment paths.','https://xrpl.org/docs/concepts/tokens/decentralized-exchange'],
  ['2015-07-30','ETH','Ethereum Frontier','Network','Developers could publish smart contracts to a shared execution environment. Lending markets, token issuance and automated exchanges could build on the same settlement layer.','https://blog.ethereum.org/en/2015/07/30/ethereum-launches','Ethereum'],
  ['2020-03-16','SOL','Solana mainnet beta','Network','Proof of History helps validators agree on the sequence of events. This gave applications such as on-chain order books another way to handle frequent updates.','https://solana.com/news/june-newsletter','Solana'],
  ['2020-09-16','UNI','Uniswap governance','Token','Uniswap already offered automated token swaps. UNI gave users a role in governing the protocol, with part of the initial supply allocated to previous users and liquidity providers.','https://blog.uniswap.org/uni'],
  ['2022-09-15','ETH','The Merge','Upgrade','Ethereum switched from mining to proof of stake. Validators began securing the chain with staked ETH, reducing the electricity required for consensus.','https://ethereum.org/roadmap/merge/','Ethereum'],
  ['2023-03-23','ARB','Arbitrum token claims','Token','Arbitrum One was already processing transactions. The ARB distribution gave eligible users voting power over the rollup ecosystem and its treasury.','https://docs.arbitrum.foundation/airdrop-eligibility-distribution','Arbitrum'],
  ['2023-05-03','SUI','Sui mainnet','Network','Sui represents assets as programmable objects. Games can update individual items directly, and the native SUI token pays for operations and secures the network.','https://www.sui.io/token-schedule','Sui'],
  ['2023-08-09',null,'Base public launch','Network','Base opened an Ethereum layer 2 to the public. Developers could deploy familiar Ethereum applications with lower transaction costs and use ETH for gas.','https://www.base.org/blog/base-is-open-for-everyone','Base'],
  ['2024-03-13','ETH','Dencun','Upgrade','Temporary data blobs gave rollups a cheaper way to publish batches of transactions to Ethereum. This reduced a major component of layer 2 transaction costs.','https://ethereum.org/roadmap/dencun/','Ethereum'],
  ['2025-11-24','MON','Monad mainnet','Network','Monad pairs Ethereum-compatible contracts with parallel execution. Developers can reuse existing tools while independent transactions are processed concurrently. MON pays fees and supports staking.','https://www.figment.io/insights/monad-mainnet-is-live-stake-mon-with-figment/','Monad']
].map(([date,ticker,title,type,description,source,chain])=>({date,ticker,title,type,description,source,chain}))

// Curated public records keyed by milestone date. See README for verification.
const evidence={
  "2009-01-03": {
    "note": "The original 50 BTC subsidy is unspendable. The address represents the public key in that output. Later transfers to it are separate.",
    "records": [
      [
        "Block 0",
        "000000000019d6689c085ae165831e934ff763ae46a2a6c172b3f1b60a8ce26f",
        "https://mempool.space/block/000000000019d6689c085ae165831e934ff763ae46a2a6c172b3f1b60a8ce26f"
      ],
      [
        "Coinbase transaction",
        "4a5e1e4baab89f3a32518a88c31bc87f618f76673e2cc77ab2127b7afdeda33b",
        "https://mempool.space/tx/4a5e1e4baab89f3a32518a88c31bc87f618f76673e2cc77ab2127b7afdeda33b"
      ],
      [
        "Genesis public key address",
        "1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa",
        "https://mempool.space/address/1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa"
      ]
    ]
  },
  "2012": {
    "note": "Early history is missing. Ledger 32,570 is the earliest publicly available record and cannot establish the genesis hash.",
    "records": [
      [
        "Ledger 32,570",
        "4109C6F2045FC7EFF4CDE8F9905D19C28820D86304080FF886B299F0206E42B5",
        "https://livenet.xrpl.org/ledgers/32570"
      ]
    ]
  },
  "2015-07-30": {
    "note": "Frontier began with an initial state containing preallocated balances. These balances were written directly into genesis.",
    "records": [
      [
        "Block 0",
        "0xd4e56740f876aef8c010b86a40d5f56745a118d0906a34e69aec8c0db1cb8fa3",
        "https://etherscan.io/block/0"
      ]
    ]
  },
  "2020-03-16": {
    "note": "The genesis hash identifies the cluster. Slot zero has its own block hash. The network link opens the Solana explorer.",
    "records": [
      [
        "Mainnet genesis hash",
        "5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d",
        "https://explorer.solana.com/"
      ],
      [
        "Slot 0",
        "4sGjMW1sUnHzSxGspuhpqLDx6wiyjNtZAMdL4VZHirAn",
        "https://explorer.solana.com/block/0"
      ]
    ]
  },
  "2020-09-16": {
    "note": "The original factory created exchange contracts in 2018. UNI was deployed on September 14, 2020, two days before the governance announcement.",
    "records": [
      [
        "V1 factory deployment",
        "0xc1b2646d0ad4a3a151ebdaaa7ef72e3ab1aa13aa49d0b7a3ca020f5ee7b1b010",
        "https://etherscan.io/tx/0xc1b2646d0ad4a3a151ebdaaa7ef72e3ab1aa13aa49d0b7a3ca020f5ee7b1b010"
      ],
      [
        "V1 factory contract",
        "0xc0a47dfe034b400b47bdad5fecda2621de6c4d95",
        "https://etherscan.io/address/0xc0a47dfe034b400b47bdad5fecda2621de6c4d95"
      ],
      [
        "UNI deployment",
        "0x4b37d2f343608457ca3322accdab2811c707acf3eb07a40dd8d9567093ea5b82",
        "https://etherscan.io/tx/0x4b37d2f343608457ca3322accdab2811c707acf3eb07a40dd8d9567093ea5b82"
      ],
      [
        "UNI contract",
        "0x1f9840a85d5af5bf1d1762f925bdaddc4201f984",
        "https://etherscan.io/address/0x1f9840a85d5af5bf1d1762f925bdaddc4201f984"
      ],
      [
        "UNI deployer",
        "0x41653c7d61609d856f29355e404f310ec4142cfb",
        "https://etherscan.io/address/0x41653c7d61609d856f29355e404f310ec4142cfb"
      ]
    ]
  },
  "2022-09-15": {
    "note": "The first proof-of-stake execution block continued the existing Ethereum chain.",
    "records": [
      [
        "Block 15,537,394",
        "0x56a9bb0302da44b8c0b3df540781424684c3af04d0b7a38d72842b762076a664",
        "https://etherscan.io/block/15537394"
      ]
    ]
  },
  "2023-03-23": {
    "note": "Arbitrum One existed before ARB. The token proxy was deployed on March 16, 2023. Claims opened a week later.",
    "records": [
      [
        "Block 0",
        "0x7ee576b35482195fc49205cec9af72ce14f003b9ae69f6ba0faef4514be8b442",
        "https://arbiscan.io/block/0"
      ],
      [
        "ARB proxy deployment",
        "0x9cdbb4672b549c26d97cac29f9cd73c1951656e0622ba4b9ed0abff2ee58698d",
        "https://arbiscan.io/tx/0x9cdbb4672b549c26d97cac29f9cd73c1951656e0622ba4b9ed0abff2ee58698d"
      ],
      [
        "ARB proxy contract",
        "0x912ce59144191c1204e64559fe8253a0e49e6548",
        "https://arbiscan.io/address/0x912ce59144191c1204e64559fe8253a0e49e6548"
      ]
    ]
  },
  "2023-05-03": {
    "note": "Sui groups transactions in checkpoints. Checkpoint zero contains the genesis transaction that initialized the chain.",
    "records": [
      [
        "Checkpoint 0 digest",
        "4btiuiMPvEENsttpZC7CZ53DruC3MAgfznDbASZ7DR6S",
        "https://suiscan.xyz/mainnet/checkpoint/0"
      ],
      [
        "Genesis transaction",
        "7CuBm1AnLgkBMB6GiEn5d3RizznF5LbawjJTs8A5dcXF",
        "https://suiscan.xyz/mainnet/tx/7CuBm1AnLgkBMB6GiEn5d3RizznF5LbawjJTs8A5dcXF"
      ]
    ]
  },
  "2023-08-09": {
    "note": "Block zero predates the August public opening. It identifies the underlying Base network.",
    "records": [
      [
        "Block 0",
        "0xf712aa9241cc24369b143cf6dce85f0902a9731e70d66818a3a5845b296c73dd",
        "https://basescan.org/block/0"
      ]
    ]
  },
  "2024-03-13": {
    "note": "The activation block introduced support for blob transactions. It belongs to the same chain as Frontier.",
    "records": [
      [
        "Block 19,426,587",
        "0xf8e2f40d98fe5862bc947c8c83d34799c50fb344d7445d020a8a946d891b62ee",
        "https://etherscan.io/block/19426587"
      ]
    ]
  },
  "2025-11-24": {
    "note": "The initial block identifies the chain. Public access began later. Block one links back to the genesis hash through its parent field.",
    "records": [
      [
        "Block 0",
        "0x0c47353304f22b1c15706367d739b850cda80b5c87bbc335014fef3d88deaac9",
        "https://monadscan.com/block/0"
      ],
      [
        "Block 1",
        "0x76ac00ea25b983893d48fc0ddac36a9c4d605b31a5cfd440c2f9f3a06941152c",
        "https://monadscan.com/block/1"
      ]
    ]
  }
}
const halvingRecords=[
  [
    [
      "Block 210,000",
      "000000000000048b95347e83192f69cf0366076336c639f9b7228e9ba171342e",
      "https://mempool.space/block/000000000000048b95347e83192f69cf0366076336c639f9b7228e9ba171342e"
    ],
    [
      "Coinbase transaction",
      "76a30f7eefb41cd01733b23218faea8a1a1a2f6bbf1a2c11e4bc77f62c8e7ce9",
      "https://mempool.space/tx/76a30f7eefb41cd01733b23218faea8a1a1a2f6bbf1a2c11e4bc77f62c8e7ce9"
    ]
  ],
  [
    [
      "Block 420,000",
      "000000000000000002cce816c0ab2c5c269cb081896b7dcb34b8422d6b74ffa1",
      "https://mempool.space/block/000000000000000002cce816c0ab2c5c269cb081896b7dcb34b8422d6b74ffa1"
    ],
    [
      "Coinbase transaction",
      "5787c3d0740f13f280118404405f1c93fb7a63a953fa482b13e23c3b03a14bd4",
      "https://mempool.space/tx/5787c3d0740f13f280118404405f1c93fb7a63a953fa482b13e23c3b03a14bd4"
    ]
  ],
  [
    [
      "Block 630,000",
      "000000000000000000024bead8df69990852c202db0e0097c1a12ea637d7e96d",
      "https://mempool.space/block/000000000000000000024bead8df69990852c202db0e0097c1a12ea637d7e96d"
    ],
    [
      "Coinbase transaction",
      "cc2ca076fd04c2aeed6d02151c447ced3d09be6fb4d4ef36cb5ed4e7a3260566",
      "https://mempool.space/tx/cc2ca076fd04c2aeed6d02151c447ced3d09be6fb4d4ef36cb5ed4e7a3260566"
    ]
  ],
  [
    [
      "Block 840,000",
      "0000000000000000000320283a032748cef8227873ff4872689bf23f1cda83a5",
      "https://mempool.space/block/0000000000000000000320283a032748cef8227873ff4872689bf23f1cda83a5"
    ],
    [
      "Coinbase transaction",
      "a0db149ace545beabbd87a8d6b20ffd6aa3b5a50e58add49a3d435f898c272cf",
      "https://mempool.space/tx/a0db149ace545beabbd87a8d6b20ffd6aa3b5a50e58add49a3d435f898c272cf"
    ]
  ]
]
