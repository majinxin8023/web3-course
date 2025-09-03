import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { CONTRACT_CONFIG } from '../config/contract';

const HomePage = ({ walletAddress }) => {
  const [swapData, setSwapData] = useState({
    fromToken: 'ETH',
    toToken: 'JXT',
    fromAmount: '',
    toAmount: '',
    exchangeRate: 1000 // 1 ETH = 1000 JXT
  });
  const [isSwapping, setIsSwapping] = useState(false);
  const [balances, setBalances] = useState({
    eth: '0',
    jxt: '0'
  });

  // 获取余额和汇率
  useEffect(() => {
    if (walletAddress) {
      // 首先检查网络，然后获取数据
      checkAndSwitchNetwork().then(() => {
        fetchBalances();
        fetchExchangeRate();
      });
    }
  }, [walletAddress]);

  // 检查并切换到正确的网络
  const checkAndSwitchNetwork = async () => {
    try {
      if (typeof window.ethereum !== 'undefined') {
        const chainId = await window.ethereum.request({ method: "eth_chainId" });
        const currentChainId = parseInt(chainId, 16);
        
        console.log('当前链ID:', currentChainId);
        console.log('期望链ID:', CONTRACT_CONFIG.NETWORK.chainId);
        
        if (currentChainId !== CONTRACT_CONFIG.NETWORK.chainId) {
          console.log('网络不匹配，尝试切换到Sepolia...');
          
          try {
            await window.ethereum.request({
              method: "wallet_switchEthereumChain",
              params: [{ chainId: `0x${CONTRACT_CONFIG.NETWORK.chainId.toString(16)}` }],
            });
            console.log('✅ 网络切换成功');
          } catch (switchError) {
            if (switchError.code === 4902) {
              // 网络不存在，添加网络
              console.log('添加Sepolia网络...');
              await window.ethereum.request({
                method: "wallet_addEthereumChain",
                params: [{
                  chainId: `0x${CONTRACT_CONFIG.NETWORK.chainId.toString(16)}`,
                  chainName: CONTRACT_CONFIG.NETWORK.name,
                  rpcUrls: [CONTRACT_CONFIG.NETWORK.rpcUrl],
                  nativeCurrency: {
                    name: "SepoliaETH",
                    symbol: "SepoliaETH",
                    decimals: 18,
                  },
                  blockExplorerUrls: ["https://sepolia.etherscan.io"],
                }],
              });
              console.log('✅ Sepolia网络添加成功');
            } else {
              throw switchError;
            }
          }
        } else {
          console.log('✅ 已在正确的网络上');
        }
      }
    } catch (error) {
      console.error('网络检查失败:', error);
      alert(`请手动切换到Sepolia测试网络\n链ID: ${CONTRACT_CONFIG.NETWORK.chainId}\nRPC: ${CONTRACT_CONFIG.NETWORK.rpcUrl}`);
    }
  };

  // 获取合约的兑换汇率
  const fetchExchangeRate = async () => {
    try {
      if (typeof window.ethereum !== 'undefined') {
        const provider = new ethers.providers.Web3Provider(window.ethereum);
        
        console.log('正在获取兑换汇率...');
        console.log('代币合约地址:', CONTRACT_CONFIG.TOKEN_ADDRESS);
        
        const tokenContract = new ethers.Contract(
          CONTRACT_CONFIG.TOKEN_ADDRESS,
          CONTRACT_CONFIG.TOKEN_ABI,
          provider
        );
        
        const contractRate = await tokenContract.getExchangeRate();
        const rateNumber = contractRate.toNumber();
        
        setSwapData(prev => ({
          ...prev,
          exchangeRate: rateNumber
        }));
        
        console.log('✅ 从合约获取的兑换汇率:', rateNumber);
      }
    } catch (error) {
      console.error('❌ 获取兑换汇率失败:', error.message);
      // 保持默认汇率 1000
    }
  };

  /**
   * 获取用户的ETH和JXT代币余额
   * 该方法会同时获取用户钱包中的原生ETH余额和JXT代币余额
   * 
   * @async
   * @function fetchBalances
   * @description 
   * 1. 检查MetaMask是否可用
   * 2. 创建Web3Provider连接到区块链
   * 3. 获取用户的ETH余额（原生代币）
   * 4. 调用JinXinToken合约获取JXT代币余额
   * 5. 格式化余额并更新状态
   * 
   * @throws {Error} 当MetaMask不可用或合约调用失败时抛出错误
   * 
   * @example
   * // 当用户连接钱包后自动调用
   * await fetchBalances();
   * // 结果会更新balances状态: { eth: "10.0000", jxt: "1500.00" }
   */
  const fetchBalances = async () => {
    try {
      // 检查MetaMask是否已安装并可用
      if (typeof window.ethereum !== 'undefined') {
        // 创建ethers.js的Web3Provider实例，连接到MetaMask
        const provider = new ethers.providers.Web3Provider(window.ethereum);
        
        // 获取用户钱包的ETH余额（以wei为单位）
        const ethBalance = await provider.getBalance(walletAddress);
        // 将wei转换为ETH单位（1 ETH = 10^18 wei）
        const ethFormatted = ethers.utils.formatEther(ethBalance);
        console.log(ethBalance, 'ethBalance (wei)') // 原始wei值
        console.log(ethFormatted, 'ethFormatted (ETH)') // 格式化后的ETH值
        
        // 获取JXT代币余额
        let jxtBalance = '0'; // 默认余额为0
        try {
          console.log('🔍 开始获取JXT代币余额...');
          console.log('代币合约地址:', CONTRACT_CONFIG.TOKEN_ADDRESS);
          console.log('用户钱包地址:', walletAddress);
          
          // 创建JinXinToken合约实例
          const tokenContract = new ethers.Contract(
            CONTRACT_CONFIG.TOKEN_ADDRESS, // 代币合约地址
            CONTRACT_CONFIG.TOKEN_ABI,     // 代币合约ABI
            provider                       // Web3Provider实例
          );
          
          console.log('✅ 代币合约实例创建成功');
          
          // 调用ERC20标准的balanceOf方法获取用户代币余额（返回最小单位）
          const tokenBalanceWei = await tokenContract.balanceOf(walletAddress);
          console.log('原始代币余额 (wei):', tokenBalanceWei.toString());
          
          // 获取代币的小数位数（通常是18位）
          const decimals = await tokenContract.decimals();
          console.log('代币小数位数:', decimals);
          
          // 将最小单位转换为可读的代币数量
          jxtBalance = ethers.utils.formatUnits(tokenBalanceWei, decimals);
          console.log('格式化后的JXT余额:', jxtBalance);
          
          // 额外检查：获取代币名称和符号
          try {
            const tokenName = await tokenContract.name();
            const tokenSymbol = await tokenContract.symbol();
            const totalSupply = await tokenContract.totalSupply();
            console.log('代币信息:', {
              name: tokenName,
              symbol: tokenSymbol,
              totalSupply: ethers.utils.formatUnits(totalSupply, decimals),
              decimals: decimals
            });
          } catch (infoError) {
            console.warn('获取代币信息失败:', infoError.message);
          }
          
        } catch (tokenError) {
          console.error('❌ 获取代币余额失败:', tokenError);
          console.error('错误详情:', {
            message: tokenError.message,
            code: tokenError.code,
            reason: tokenError.reason
          });
          
          // 如果合约调用失败（如合约不存在、网络问题等），使用0作为默认值
          // 这样可以避免整个余额获取功能崩溃
        }
        
        // 更新组件状态，显示格式化后的余额
        setBalances({
          eth: parseFloat(ethFormatted).toFixed(4), // ETH保留4位小数
          jxt: parseFloat(jxtBalance).toFixed(2)    // JXT保留2位小数
        });
      }
    } catch (error) {
      console.error('获取余额失败:', error);
      // 捕获所有其他可能的错误，确保应用不会崩溃
    }
  };

  const handleInputChange = (field, value) => {
    setSwapData(prev => {
      const newData = { ...prev, [field]: value };
      
      // 自动计算兑换金额
      if (field === 'fromAmount') {
        if (prev.fromToken === 'ETH' && prev.toToken === 'JXT') {
          newData.toAmount = (parseFloat(value || 0) * prev.exchangeRate).toFixed(2);
        } else if (prev.fromToken === 'JXT' && prev.toToken === 'ETH') {
          newData.toAmount = (parseFloat(value || 0) / prev.exchangeRate).toFixed(6);
        }
      }
      
      return newData;
    });
  };

  const handleTokenSwitch = () => {
    setSwapData(prev => ({
      ...prev,
      fromToken: prev.toToken,
      toToken: prev.fromToken,
      fromAmount: prev.toAmount,
      toAmount: prev.fromAmount,
      exchangeRate: prev.fromToken === 'ETH' ? 1/prev.exchangeRate : prev.exchangeRate * prev.exchangeRate
    }));
  };

  const handleSwap = async () => {
    if (!walletAddress) {
      alert('请先连接钱包！');
      return;
    }

    if (!swapData.fromAmount || parseFloat(swapData.fromAmount) <= 0) {
      alert('请输入有效的兑换金额！');
      return;
    }

    setIsSwapping(true);
    try {
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const signer = provider.getSigner();
      
      const tokenContract = new ethers.Contract(
        CONTRACT_CONFIG.TOKEN_ADDRESS,
        CONTRACT_CONFIG.TOKEN_ABI,
        signer
      );

      let tx;
      
      if (swapData.fromToken === 'ETH') {
        // ETH → JXT: 调用 buyTokens 函数
        const ethAmount = ethers.utils.parseEther(swapData.fromAmount);
        tx = await tokenContract.buyTokens({ value: ethAmount });
        
        console.log('购买代币交易已提交:', tx.hash);
        await tx.wait();
        console.log('购买代币交易已确认');
        
      } else {
        // JXT → ETH: 调用 sellTokens 函数
        const decimals = await tokenContract.decimals();
        const tokenAmount = ethers.utils.parseUnits(swapData.fromAmount, decimals);
        
        tx = await tokenContract.sellTokens(tokenAmount);
        
        console.log('出售代币交易已提交:', tx.hash);
        await tx.wait();
        console.log('出售代币交易已确认');
      }
      
      alert(`🎉 兑换成功！\n${swapData.fromAmount} ${swapData.fromToken} → ${swapData.toAmount} ${swapData.toToken}\n\n交易哈希: ${tx.hash}`);
      
      // 重新获取余额
      await fetchBalances();
      
      // 清空表单
      setSwapData(prev => ({
        ...prev,
        fromAmount: '',
        toAmount: ''
      }));
      
    } catch (error) {
      console.error('兑换失败:', error);
      
      // 处理用户取消交易的情况
      if (error.code === 4001) {
        alert('用户取消了交易');
      } else if (error.message?.includes('insufficient')) {
        alert('余额不足，请检查您的余额');
      } else if (error.message?.includes('too small')) {
        alert('兑换金额过小，请增加兑换数量');
      } else {
        alert(`兑换失败: ${error.message || '未知错误'}`);
      }
    } finally {
      setIsSwapping(false);
    }
  };

  const isSwapValid = () => {
    const amount = parseFloat(swapData.fromAmount);
    if (!amount || amount <= 0) return false;
    
    if (swapData.fromToken === 'ETH') {
      return amount <= parseFloat(balances.eth);
    } else {
      return amount <= parseFloat(balances.jxt);
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* 代币兑换功能 */}
      <div className="max-w-md mx-auto mb-12">
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <h3 className="text-xl font-bold text-gray-900 mb-6 text-center">代币兑换</h3>
          
          {/* 余额显示 */}
          {walletAddress && (
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <h4 className="text-sm font-medium text-gray-700 mb-2">我的余额</h4>
              <div className="flex justify-between text-sm">
                <span>ETH: <span className="font-mono font-medium">{balances.eth}</span></span>
                <span>JXT: <span className="font-mono font-medium">{balances.jxt}</span></span>
              </div>
            </div>
          )}
          
          {/* 兑换表单 */}
          <div className="space-y-4">
            {/* From Token */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm font-medium text-gray-700">从</label>
                <span className="text-xs text-gray-500">
                  余额: {swapData.fromToken === 'ETH' ? balances.eth : balances.jxt} {swapData.fromToken}
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <input
                  type="number"
                  value={swapData.fromAmount}
                  onChange={(e) => handleInputChange('fromAmount', e.target.value)}
                  placeholder="0.0"
                  className="flex-1 text-2xl font-medium bg-transparent outline-none"
                  step="0.000001"
                />
                <div className="flex items-center bg-white rounded-lg px-3 py-2 border">
                  <span className="text-sm font-medium">{swapData.fromToken}</span>
                </div>
              </div>
            </div>

            {/* 兑换按钮 */}
            <div className="flex justify-center">
              <button
                onClick={handleTokenSwitch}
                className="p-2 bg-blue-100 hover:bg-blue-200 rounded-full transition-colors"
              >
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                </svg>
              </button>
            </div>

            {/* To Token */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm font-medium text-gray-700">到</label>
                <span className="text-xs text-gray-500">
                  余额: {swapData.toToken === 'ETH' ? balances.eth : balances.jxt} {swapData.toToken}
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <input
                  type="number"
                  value={swapData.toAmount}
                  readOnly
                  placeholder="0.0"
                  className="flex-1 text-2xl font-medium bg-transparent outline-none text-gray-600"
                />
                <div className="flex items-center bg-white rounded-lg px-3 py-2 border">
                  <span className="text-sm font-medium">{swapData.toToken}</span>
                </div>
              </div>
            </div>

            {/* 汇率信息 */}
            <div className="text-center text-sm text-gray-500">
              1 {swapData.fromToken} = {
                swapData.fromToken === 'ETH' 
                  ? swapData.exchangeRate 
                  : (1/swapData.exchangeRate).toFixed(6)
              } {swapData.toToken}
            </div>

            {/* 兑换按钮 */}
            <button
              onClick={handleSwap}
              disabled={!isSwapValid() || isSwapping}
              className={`w-full py-4 rounded-xl font-medium transition-all duration-200 ${
                isSwapValid() && !isSwapping
                  ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:from-blue-600 hover:to-purple-700 shadow-lg hover:shadow-xl'
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
              }`}
            >
              {isSwapping ? (
                <div className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  兑换中...
                </div>
              ) : !walletAddress ? (
                '请先连接钱包'
              ) : !isSwapValid() ? (
                '余额不足或金额无效'
              ) : (
                '兑换'
              )}
            </button>
          </div>
        </div>
      </div>
      {!walletAddress && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 max-w-md mx-auto rounded-md mt-12">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-yellow-700">
                请先连接MetaMask钱包以享受完整功能
              </p>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default HomePage;
