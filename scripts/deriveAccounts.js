const { ethers } = require("ethers");

async function main() {
  const mnemonic = "test test test test test test test test test test test junk";
  const derivation = (index) => `m/44'/60'/0'/0/${index}`;

  const wallet0 = ethers.HDNodeWallet.fromPhrase(mnemonic, derivation(0));
  const wallet1 = ethers.HDNodeWallet.fromPhrase(mnemonic, derivation(1));

  console.log("Account #0:", wallet0.address, wallet0.privateKey);
  console.log("Account #1:", wallet1.address, wallet1.privateKey);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});

