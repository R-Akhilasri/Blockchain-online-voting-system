const SHA256 = require("crypto-js/sha256");
const BlockModel = require("../models/Block");

class Blockchain {

  async createGenesisBlock() {
    const existing = await BlockModel.findOne({ index: 0 });

    if (!existing) {
      const genesis = {
        index: 0,
        timestamp: Date.now(),
        data: { message: "Genesis Block" },
        previousHash: "0",
      };

      genesis.hash = this.calculateHash(genesis);

      await BlockModel.create(genesis);
    }
  }

  calculateHash(block) {
    return SHA256(
      block.index +
        block.previousHash +
        block.timestamp +
        JSON.stringify(block.data)
    ).toString();
  }

  async getLatestBlock() {
    return await BlockModel.findOne().sort({ index: -1 });
  }

  async addBlock(data) {
    const latestBlock = await this.getLatestBlock();

    const newBlock = {
      index: latestBlock.index + 1,
      timestamp: Date.now(),
      data: data,
      previousHash: latestBlock.hash,
    };

    newBlock.hash = this.calculateHash(newBlock);

    return await BlockModel.create(newBlock);
  }

  async isChainValid() {
  const blocks = await BlockModel.find().sort({ index: 1 });

  for (let i = 1; i < blocks.length; i++) {
    const current = blocks[i];
    const previous = blocks[i - 1];

    // Recalculate hash
    const recalculatedHash = this.calculateHash(current);

    if (current.hash !== recalculatedHash) {
      return false;
    }

    if (current.previousHash !== previous.hash) {
      return false;
    }
  }

  return true;
}
}

module.exports = new Blockchain();