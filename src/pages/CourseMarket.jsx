import React, { useState, useEffect } from 'react';
import { useAtom } from 'jotai';
import { ethers } from 'ethers';
import { courseAtom, loadCoursesFromStorageAtom } from '../store/courseStore';
import { CONTRACT_CONFIG, checkNetwork } from '../config/contract';

const CourseMarket = () => {
  const [loading, setLoading] = useState(true);
  const [walletAddress, setWalletAddress] = useState('');
  const [userTokenBalance, setUserTokenBalance] = useState('0');
  const [userAllowance, setUserAllowance] = useState('0');
  const [processingTx, setProcessingTx] = useState(null); // 正在处理的交易ID
  const [coursePurchaseStatus, setCoursePurchaseStatus] = useState({}); // 课程购买状态
  
  // Jotai store
  const [courses] = useAtom(courseAtom);
  const [, loadCoursesFromStorage] = useAtom(loadCoursesFromStorageAtom);



  useEffect(() => {
    // 从localStorage加载课程数据
    loadCoursesFromStorage();
    
    // 检查钱包连接
    checkWalletConnection();
    
    // 如果localStorage中没有数据，使用模拟数据
    setTimeout(() => {
      if (courses.length === 0) {
        // 这里可以添加模拟数据，但通常应该从localStorage或API加载
        console.log('📚 没有找到本地课程数据');
      }
      setLoading(false);
    }, 500);
  }, [loadCoursesFromStorage, courses.length]);

  // 检查钱包连接
  const checkWalletConnection = async () => {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
          setWalletAddress(accounts[0]);
          await loadUserTokenInfo(accounts[0]);
        }
      } catch (error) {
        console.error('检查钱包连接失败:', error);
      }
    }
  };

  // 加载用户代币信息
  const loadUserTokenInfo = async (address) => {
    try {
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const tokenContract = new ethers.Contract(
        CONTRACT_CONFIG.TOKEN_ADDRESS,
        CONTRACT_CONFIG.TOKEN_ABI,
        provider
      );

      // 获取用户代币余额
      const balance = await tokenContract.balanceOf(address);
      setUserTokenBalance(ethers.utils.formatUnits(balance, 6)); // JXT使用6位小数

      // 获取用户对课程平台的授权额度
      const allowance = await tokenContract.allowance(address, CONTRACT_CONFIG.CONTRACT_ADDRESS);
      setUserAllowance(ethers.utils.formatUnits(allowance, 6));

      // 检查所有课程的购买状态
      const coursePlatform = new ethers.Contract(
        CONTRACT_CONFIG.CONTRACT_ADDRESS,
        CONTRACT_CONFIG.CONTRACT_ABI,
        provider
      );

      const purchaseStatus = {};
      for (const course of courses) {
        try {
          const hasPurchased = await coursePlatform.hasPurchased(course.id, address);
          purchaseStatus[course.id] = hasPurchased;
        } catch (error) {
          console.error(`检查课程 ${course.id} 购买状态失败:`, error);
          purchaseStatus[course.id] = false;
        }
      }
      setCoursePurchaseStatus(purchaseStatus);

      console.log('用户代币信息:', {
        balance: ethers.utils.formatUnits(balance, 6),
        allowance: ethers.utils.formatUnits(allowance, 6),
        purchaseStatus
      });
    } catch (error) {
      console.error('加载用户代币信息失败:', error);
    }
  };

  // 判断用户状态
  const getUserStatus = (course) => {
    if (!walletAddress) {
      return 'not_connected'; // 未连接钱包
    }
    
    if (course.creator.toLowerCase() === walletAddress.toLowerCase()) {
      return 'creator'; // 课程创建者
    }
    
    // 使用缓存的购买状态
    const hasPurchased = coursePurchaseStatus[course.id];
    return hasPurchased ? 'purchased' : 'not_purchased';
  };

  // 授权代币
  const handleApprove = async (course) => {
    if (!walletAddress) {
      alert('请先连接MetaMask钱包！');
      return;
    }

    try {
      setProcessingTx(course.id);
      
      // 检查网络
      await checkNetwork();
      
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const signer = provider.getSigner();
      const tokenContract = new ethers.Contract(
        CONTRACT_CONFIG.TOKEN_ADDRESS,
        CONTRACT_CONFIG.TOKEN_ABI,
        signer
      );

      // 计算需要授权的金额（课程价格）
      const priceValue = ethers.utils.parseUnits(course.price, 6);
      
      console.log('🔐 开始授权代币...');
      console.log('授权金额:', ethers.utils.formatUnits(priceValue, 6), 'JXT');
      
      // 调用approve方法
      const tx = await tokenContract.approve(CONTRACT_CONFIG.CONTRACT_ADDRESS, priceValue);
      
      console.log('⏳ 等待授权交易确认...');
      console.log('交易哈希:', tx.hash);
      
      await tx.wait();
      
      console.log('✅ 授权成功！');
      
      // 更新用户授权额度
      await loadUserTokenInfo(walletAddress);
      
      alert(`✅ 授权成功！\n\n已授权 ${course.price} JXT 用于购买课程`);
      
    } catch (error) {
      console.error('❌ 授权失败:', error);
      let errorMessage = '授权失败';
      
      if (error.code === 'USER_REJECTED') {
        errorMessage = '用户取消了交易';
      } else if (error.code === 'INSUFFICIENT_FUNDS') {
        errorMessage = 'JXT余额不足';
      } else if (error.message.includes('price must be > 0')) {
        errorMessage = '价格必须大于0';
      }
      
      alert(`授权失败: ${errorMessage}`);
    } finally {
      setProcessingTx(null);
    }
  };

  // 购买课程
  const handleBuy = async (course) => {
    if (!walletAddress) {
      alert('请先连接MetaMask钱包！');
      return;
    }

    try {
      setProcessingTx(course.id);
      
      // 检查网络
      await checkNetwork();
      
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const signer = provider.getSigner();
      const coursePlatform = new ethers.Contract(
        CONTRACT_CONFIG.CONTRACT_ADDRESS,
        CONTRACT_CONFIG.CONTRACT_ABI,
        signer
      );

      console.log('🛒 开始购买课程...');
      console.log('课程ID:', course.id);
      console.log('课程价格:', course.price, 'JXT');
      
      // 调用purchaseCourse方法
      const tx = await coursePlatform.purchaseCourse(course.id);
      
      console.log('⏳ 等待购买交易确认...');
      console.log('交易哈希:', tx.hash);
      
      const receipt = await tx.wait();
      
      console.log('✅ 购买成功！');
      console.log('区块号:', receipt.blockNumber);
      
      // 更新用户代币信息和购买状态
      await loadUserTokenInfo(walletAddress);
      
      // 立即更新购买状态
      setCoursePurchaseStatus(prev => ({
        ...prev,
        [course.id]: true
      }));
      
      alert(`🎉 购买成功！\n\n课程: ${course.title}\n交易哈希: ${tx.hash}\n区块号: ${receipt.blockNumber}`);
      
    } catch (error) {
      console.error('❌ 购买失败:', error);
      let errorMessage = '购买失败';
      
      if (error.code === 'USER_REJECTED') {
        errorMessage = '用户取消了交易';
      } else if (error.code === 'INSUFFICIENT_FUNDS') {
        errorMessage = 'JXT余额不足或授权额度不足';
      } else if (error.message.includes('Already purchased')) {
        errorMessage = '您已经购买过这门课程了';
      } else if (error.message.includes('Course does not exist')) {
        errorMessage = '课程不存在';
      } else if (error.message.includes('Insufficient payment')) {
        errorMessage = '支付金额不足';
      }
      
      alert(`购买失败: ${errorMessage}`);
    } finally {
      setProcessingTx(null);
    }
  };

  // 查看课程内容
  const handleLook = (course) => {
    if (course.videoUrl) {
      window.open(course.videoUrl, '_blank');
    } else {
      alert('课程视频链接不可用');
    }
  };

  // 连接钱包
  const connectWallet = async () => {
    if (typeof window.ethereum === 'undefined') {
      alert('请安装MetaMask钱包!');
      return;
    }

    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      setWalletAddress(accounts[0]);
      await loadUserTokenInfo(accounts[0]);
      alert('钱包连接成功！');
    } catch (error) {
      console.error('连接钱包失败:', error);
      alert('连接钱包失败，请重试');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-xl text-gray-600">加载课程中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 课程列表 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {courses.map(course => (
            <div key={course.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
              {/* 课程图片 */}
              <div className="h-48 bg-gradient-to-r from-blue-400 to-purple-500 flex items-center justify-center">
                <div className="text-white text-lg font-semibold text-center px-4">{course.title}</div>
              </div>

              {/* 课程信息 */}
              <div className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    course.status === 'active' ? 'bg-green-100 text-green-800' :
                    course.status === 'inactive' ? 'bg-gray-100 text-gray-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {course.status === 'active' ? '活跃' : course.status === 'inactive' ? '暂停' : '售罄'}
                  </span>
                  <div className="flex items-center">
                    <svg className="w-4 h-4 text-blue-400 mr-1" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span className="text-sm text-gray-600">已上链</span>
                  </div>
                </div>

                <h3 className="text-lg font-semibold text-gray-900 mb-2">{course.title}</h3>
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">{course.description}</p>

                <div className="flex items-center text-sm text-gray-500 mb-4">
                  <span className="mr-4">👤 {course.creator.slice(0, 6)}...{course.creator.slice(-4)}</span>
                  <span className="mr-4">📅 {new Date(course.createdAt).toLocaleDateString()}</span>
                  <span>🔗 课程ID: {course.id}</span>
                </div>

                {course.videoUrl && (
                  <div className="mb-4">
                    <a 
                      href={course.videoUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 text-sm underline"
                    >
                      📹 查看视频内容
                    </a>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <div className="text-right">
                    <div className="text-2xl font-bold text-blue-600">{course.price} {course.currency}</div>
                    <div className="text-xs text-gray-500">区块链课程</div>
                    {walletAddress && (
                      <div className="text-xs text-gray-400 mt-1">
                        JXT余额: {parseFloat(userTokenBalance).toFixed(2)}
                      </div>
                    )}
                  </div>
                  
                  {/* 根据用户状态显示不同按钮 */}
                  <div className="flex flex-col gap-2">
                    {(() => {
                      const userStatus = getUserStatus(course);
                      const isProcessing = processingTx === course.id;
                      const hasEnoughBalance = parseFloat(userTokenBalance) >= parseFloat(course.price);
                      const hasEnoughAllowance = parseFloat(userAllowance) >= parseFloat(course.price);
                      
                      switch (userStatus) {
                        case 'not_connected':
                          return (
                            <button
                              onClick={connectWallet}
                              className="px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white font-medium rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-200"
                            >
                              连接钱包
                            </button>
                          );
                        
                        case 'creator':
                          return (
                            <div className="flex flex-col gap-2">
                              <button
                                onClick={() => handleLook(course)}
                                className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-medium rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200"
                              >
                                📖 查看内容
                              </button>
                              <div className="text-xs text-center text-gray-500">
                                您创建的课程
                              </div>
                            </div>
                          );
                        
                        case 'not_purchased':
                          if (!hasEnoughBalance) {
                            return (
                              <div className="text-center">
                                <div className="text-sm text-red-600 mb-2">余额不足</div>
                                <button
                                  onClick={() => alert('请先获取JXT代币')}
                                  className="px-4 py-2 bg-gray-400 text-white font-medium rounded-lg cursor-not-allowed"
                                  disabled
                                >
                                  余额不足
                                </button>
                              </div>
                            );
                          }
                          
                          if (!hasEnoughAllowance) {
                            return (
                              <button
                                onClick={() => handleApprove(course)}
                                disabled={isProcessing}
                                className={`px-4 py-2 font-medium rounded-lg transition-all duration-200 ${
                                  isProcessing
                                    ? 'bg-yellow-400 text-white cursor-not-allowed'
                                    : 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-white hover:from-yellow-600 hover:to-yellow-700'
                                }`}
                              >
                                {isProcessing ? '⏳ 授权中...' : '🔐 授权JXT'}
                              </button>
                            );
                          }
                          
                          return (
                            <button
                              onClick={() => handleBuy(course)}
                              disabled={isProcessing}
                              className={`px-4 py-2 font-medium rounded-lg transition-all duration-200 ${
                                isProcessing
                                  ? 'bg-blue-400 text-white cursor-not-allowed'
                                  : 'bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:from-blue-600 hover:to-purple-700'
                              }`}
                            >
                              {isProcessing ? '⏳ 购买中...' : '🛒 立即购买'}
                            </button>
                          );
                        
                        case 'purchased':
                          return (
                            <button
                              onClick={() => handleLook(course)}
                              className="px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white font-medium rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-200"
                            >
                              📖 查看内容
                            </button>
                          );
                        
                        default:
                          return (
                            <button
                              onClick={connectWallet}
                              className="px-4 py-2 bg-gradient-to-r from-gray-500 to-gray-600 text-white font-medium rounded-lg hover:from-gray-600 hover:to-gray-700 transition-all duration-200"
                            >
                              连接钱包
                            </button>
                          );
                      }
                    })()}
                  </div>
                </div>

                {/* 区块链信息 */}
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="text-xs text-gray-500 space-y-1">
                    <div>交易哈希: {course.transactionHash.slice(0, 10)}...</div>
                    <div>区块号: {course.blockNumber}</div>
                    <div>Gas使用: {course.gasUsed}</div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 空状态 */}
        {courses.length === 0 && (
          <div className="text-center py-12">
            <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0118 12a8 8 0 00-16 0 8.001 8.001 0 005.293 7.293z" />
            </svg>
            <h3 className="text-lg font-medium text-gray-900 mb-2">没有找到相关课程</h3>
            <p className="text-gray-500">尝试调整搜索关键词或选择其他分类</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseMarket;
