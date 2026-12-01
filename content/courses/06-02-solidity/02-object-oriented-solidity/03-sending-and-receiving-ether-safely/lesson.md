---
title: Sending and receiving Ether safely
slug: sending-and-receiving-ether-safely
grade: Intermediate
priority: High
---

```solidity
// Recommended: call with checks-effects-interactions + reentrancy guard
(bool ok, ) = payable(to).call{value: amount}("");
require(ok, "ETH transfer failed");

// transfer/send forward only 2,300 gas: can break with smart-contract wallets; generally avoid
payable(to).transfer(amount);            // reverts on failure
bool sent = payable(to).send(amount);    // returns false on failure
```

**Pull over push:** instead of sending Ether to many users in a loop (one failing recipient blocks everyone; gas limits), record balances and let each user `withdraw()`.
