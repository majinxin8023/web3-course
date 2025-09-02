# 🔍 创建课程失败调试清单

## 📋 **常见失败原因及解决方案**

### **1. 网络问题**

- ✅ 确认 Hardhat 本地网络正在运行

```bash
npx hardhat node
```

- ✅ 检查 MetaMask 是否连接到正确网络（Chain ID: 31337）
- ✅ 验证合约地址是否正确：`0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0`

### **2. 钱包问题**

- ✅ 确认 MetaMask 已连接
- ✅ 检查账户 ETH 余额是否足够支付 Gas 费用
- ✅ 确认使用的是正确的测试账户

### **3. 价格参数问题**

- ✅ 价格必须大于 0
- ✅ ETH 价格不能超过约 18.446（uint64 限制）
- ✅ JXT 价格支持 6 位小数，最大值约 18,446,744
- ✅ USDC/USDT 价格支持 6 位小数
- ✅ MATIC 价格支持 18 位小数，但受 uint64 限制
- ✅ 所有币种都使用 BigNumber 处理，避免精度丢失

### **4. 合约参数问题**

- ✅ 课程标题不能为空
- ✅ 价格数据类型必须匹配合约要求（uint64）

## 🛠️ **调试步骤**

### **Step 1: 检查网络连接**

```javascript
// 在浏览器控制台运行
window.ethereum
  .request({ method: "eth_chainId" })
  .then((chainId) => console.log("当前链ID:", parseInt(chainId, 16)));

window.ethereum
  .request({ method: "eth_accounts" })
  .then((accounts) => console.log("连接的账户:", accounts));
```

### **Step 2: 检查合约连接**

```javascript
// 检查合约是否存在
fetch("http://127.0.0.1:8545", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    jsonrpc: "2.0",
    method: "eth_getCode",
    params: ["0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0", "latest"],
    id: 1,
  }),
})
  .then((res) => res.json())
  .then((data) => {
    if (data.result === "0x") {
      console.log("❌ 合约不存在，请重新部署");
    } else {
      console.log("✅ 合约存在");
    }
  });
```

### **Step 3: 检查余额**

```javascript
// 检查ETH余额
window.ethereum
  .request({
    method: "eth_getBalance",
    params: [账户地址, "latest"],
  })
  .then((balance) => {
    const ethBalance = parseInt(balance, 16) / 1e18;
    console.log("ETH余额:", ethBalance);
  });
```

## 📝 **错误代码对照表**

| 错误代码             | 含义           | 解决方案                        |
| -------------------- | -------------- | ------------------------------- |
| `INSUFFICIENT_FUNDS` | 余额不足       | 检查 ETH 余额，确保足够支付 Gas |
| `USER_REJECTED`      | 用户取消交易   | 用户在 MetaMask 中确认交易      |
| `-32603`             | 合约执行失败   | 检查合约参数和逻辑              |
| `4001`               | 用户拒绝请求   | 用户需要在 MetaMask 中授权      |
| `execution reverted` | 合约执行被回滚 | 检查合约条件和参数              |

## 🚨 **具体错误信息分析**

### **如果看到 "price must be > 0"**

- 原因：价格参数为 0 或负数
- 解决：确保输入的价格大于 0

### **如果看到 "overflow" 或数值错误**

- 原因：价格超出 uint64 范围
- 解决：
  - ETH: 不超过约 18.446
  - JXT: 不超过约 18,446,744（6 位小数）
  - USDC/USDT: 不超过约 18,446,744（6 位小数）
  - MATIC: 不超过约 0.000018（18 位小数）

### **如果看到 "missing revert data"**

- 原因：合约地址错误或网络问题
- 解决：检查合约地址和网络连接

### **如果看到网络错误**

- 原因：无法连接到 Hardhat 网络
- 解决：重启 Hardhat 节点，检查 RPC 地址

## 🔢 **BigNumber 处理说明**

### **为什么使用 BigNumber？**

- JavaScript 的 Number 类型在处理大整数时会丢失精度
- uint64 最大值为 18,446,744,073,709,551,615，超出 JavaScript 安全整数范围
- ethers.js 的 BigNumber 提供了精确的大数计算

### **不同币种的小数位处理**

```javascript
// ETH: 18位小数 (Wei)
ethers.utils.parseEther("1.5"); // 1500000000000000000

// JXT: 6位小数 (自定义)
ethers.utils.parseUnits("100.5", 6); // 100500000

// USDC/USDT: 6位小数
ethers.utils.parseUnits("50.25", 6); // 50250000

// MATIC: 18位小数
ethers.utils.parseUnits("0.001", 18); // 1000000000000000
```

### **uint64 范围限制**

```javascript
const uint64Max = ethers.BigNumber.from("18446744073709551615");

// 检查是否超出范围
if (priceValue.gt(uint64Max)) {
  throw new Error("价格超出uint64范围");
}
```

## 💡 **最佳实践**

1. **测试前准备**：

   - 启动 Hardhat 节点
   - 导入测试账户到 MetaMask
   - 确认网络配置正确

2. **参数验证**：

   - 使用合理的价格值（如：0.01 ETH）
   - 确保课程标题有意义
   - 填写所有必填字段

3. **调试工具**：
   - 打开浏览器开发者工具查看控制台日志
   - 检查 Network 标签页的 HTTP 请求
   - 使用 MetaMask 的活动标签查看交易状态

## 🔄 **重试流程**

如果创建失败：

1. 检查控制台错误信息
2. 根据错误代码查找对应解决方案
3. 修复问题后重新尝试
4. 如果持续失败，重启 Hardhat 节点和浏览器
