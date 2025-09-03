import React, { useState } from 'react';
import { ethers } from 'ethers';
import { useAtom } from 'jotai';
import { CONTRACT_CONFIG, checkNetwork } from '../config/contract';
import { addCourseAtom } from '../store/courseStore';

const CreateCourse = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    videoUrl: '',
    price: '',
    currency: 'JXT'
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Jotai store
  const [, addCourse] = useAtom(addCourseAtom);

  const currencies = [
    { value: 'JXT', label: 'JXT (金鑫币) - 18位小数' },
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // 调用智能合约函数
  const callContract = async (walletAddress, courseId) => {
    try {
      console.log('🚀 开始调用智能合约创建课程...');
      console.log('钱包地址:', walletAddress);
      console.log('课程ID:', courseId);
      console.log('课程数据:', formData);

      // 检查网络
      await checkNetwork();

      // 创建provider和signer
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const signer = provider.getSigner();
      console.log('signer', signer);
      console.log('provider', provider);
      // 创建合约实例
      const coursePlatform = new ethers.Contract(
        CONTRACT_CONFIG.CONTRACT_ADDRESS,
        CONTRACT_CONFIG.CONTRACT_ABI,
        signer
      );
      console.log('coursePlatform', coursePlatform);
      // 转换价格 - 合约期望uint64类型，直接使用整数
      let priceValue;
      const uint64Max = ethers.BigNumber.from("18446744073709551615"); // 2^64 - 1
      
      try {
        const priceFloat = parseFloat(formData.price);
        if (priceFloat <= 0) {
          throw new Error('价格必须大于0');
        }
        
        // 对于JXT代币，合约期望的是最小单位（6位小数）
        // 例如：用户输入1.5 JXT，应该转换为1500000（1.5 * 10^6）
        let decimals = 18; // JXT使用18位小数
        
        // 将价格转换为最小单位
        const priceString = priceFloat.toFixed(decimals);
        priceValue = ethers.utils.parseUnits(priceString, decimals);
        
        // 检查是否超出uint64范围
        if (priceValue.gt(uint64Max)) {
          throw new Error(`JXT价格超出范围，最大支持${ethers.utils.formatUnits(uint64Max, decimals)} JXT`);
        }
        
        console.log('价格转换详情:', {
          原始价格: formData.price,
          转换后价格: priceValue.toString(),
          格式化显示: ethers.utils.formatUnits(priceValue, decimals) + ' JXT',    
          最大支持: ethers.utils.formatUnits(uint64Max, decimals) + ' JXT'
        });
        
      } catch (error) {
        if (error.message.includes('invalid BigNumber string') || error.message.includes('fractional component exceeds decimals')) {
          throw new Error('价格格式无效，请输入有效数字');
        }
        throw error;
      }

      console.log('📝 调用createCourse方法...');
      console.log('课程标题:', formData.title);
      console.log('课程价格:', priceValue.toString());
      console.log('币种:', formData.currency);

      // 调用合约的createCourse方法
      const tx = await coursePlatform.createCourse(
        formData.title,
        priceValue
      );

      console.log('⏳ 等待交易确认...');
      console.log('交易哈希:', tx.hash);

      // 等待交易确认
      const receipt = await tx.wait();
      
      console.log('✅ 交易确认成功!');
      console.log('区块号:', receipt.blockNumber);
      console.log('Gas使用量:', receipt.gasUsed.toString());

      // 从事件中获取课程ID
      const courseCreatedEvent = receipt.events?.find(
        event => event.event === 'CourseCreated'
      );
      
      const actualCourseId = courseCreatedEvent ? courseCreatedEvent.args.courseId.toString() : courseId;
      
      console.log('事件详情:', {
        events: receipt.events,
        courseCreatedEvent: courseCreatedEvent,
        actualCourseId: actualCourseId
      });

      return {
        success: true,
        transactionHash: tx.hash,
        courseId: actualCourseId,
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString()
      };

    } catch (error) {
      console.error('❌ 合约调用失败:', error);
      console.error('错误详情:', {
        code: error.code,
        message: error.message,
        data: error.data,
        reason: error.reason,
        stack: error.stack
      });
      
      // 提供更友好的错误信息
      let errorMessage = '创建课程失败';
      
      if (error.code === 'INSUFFICIENT_FUNDS') {
        errorMessage = '余额不足，请检查ETH余额';
      } else if (error.code === 'USER_REJECTED') {
        errorMessage = '用户取消了交易';
      } else if (error.code === -32603 || error.message.includes('execution reverted')) {
        // 智能合约执行失败
        if (error.reason) {
          errorMessage = `合约执行失败: ${error.reason}`;
        } else if (error.message.includes('price must be > 0')) {
          errorMessage = '价格必须大于0';
        } else if (error.message.includes('overflow')) {
          errorMessage = '价格数值过大，请减小价格';
        } else {
          errorMessage = '合约执行失败，请检查参数';
        }
      } else if (error.message.includes('network')) {
        errorMessage = '网络错误，请检查网络连接和合约地址';
      } else if (error.message.includes('missing revert data')) {
        errorMessage = '合约调用失败，可能是合约地址错误或网络问题';
      } else if (error.message.includes('价格')) {
        errorMessage = error.message; // 自定义价格错误
      } else if (error.message.includes('nonce')) {
        errorMessage = '交易nonce错误，请刷新页面重试';
      } else if (error.message.includes('gas')) {
        errorMessage = 'Gas费用不足，请增加Gas限制';
      }
      
      throw new Error(errorMessage);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // 检查钱包是否连接
    if (typeof window.ethereum === 'undefined') {
      alert('请先安装MetaMask钱包!');
      return;
    }

    try {
      // 获取当前连接的账户
      const accounts = await window.ethereum.request({ method: 'eth_accounts' });
      if (accounts.length === 0) {
        alert('请先连接MetaMask钱包!');
        return;
      }

      const walletAddress = accounts[0];
      setIsSubmitting(true);

      // 生成课程ID（这里使用时间戳作为示例）
      const courseId = Date.now().toString();
      
      // 调用智能合约
      const result = await callContract(walletAddress, courseId);
      
      // 创建课程数据对象
      const courseData = {
        id: result.courseId,
        title: formData.title,
        description: formData.description,
        videoUrl: formData.videoUrl,
        price: formData.price,
        currency: formData.currency,
        creator: walletAddress,
        transactionHash: result.transactionHash,
        blockNumber: result.blockNumber,
        gasUsed: result.gasUsed,
        createdAt: new Date().toISOString(),
        status: 'active' // 课程状态：active, inactive, sold_out
      };
      
      // 存储到Jotai store和localStorage
      addCourse(courseData);
      
      alert(`🎉 课程创建成功！\n\n📋 课程ID: ${result.courseId}\n👤 钱包地址: ${walletAddress}\n🔗 交易哈希: ${result.transactionHash}\n📦 区块号: ${result.blockNumber}\n⛽ Gas使用: ${result.gasUsed}\n\n课程已成功上链并保存到本地！`);
      
      // 重置表单
      setFormData({
        title: '',
        description: '',
        videoUrl: '',
        price: '',
        currency: 'JXT'
      });
      
    } catch (error) {
      console.error('创建课程失败:', error);
      alert(`创建课程失败: ${error.message}\n\n请检查:\n1. 网络连接是否正常\n2. MetaMask是否连接到Sepolia测试网\n3. 钱包是否有足够的ETH支付Gas费用\n4. 价格是否在有效范围内`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormValid = () => {
    return formData.title.trim() && 
           formData.description.trim() && 
           formData.videoUrl.trim() && 
           formData.price.trim();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 页面标题 */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">创建课程</h1>
          <p className="text-xl text-gray-600">
            分享你的知识，帮助他人学习Web3技术
          </p>
        </div>

        {/* 表单 */}
        <div className="bg-white rounded-lg shadow-md p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* 课程标题 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                课程标题 *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="请输入课程标题"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            {/* 课程描述 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                课程描述 *
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="详细描述你的课程内容和特色"
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            {/* 视频链接 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                视频链接 *
              </label>
              <input
                type="url"
                name="videoUrl"
                value={formData.videoUrl}
                onChange={handleInputChange}
                placeholder="https://example.com/video.mp4"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
              <p className="text-xs text-gray-500 mt-1">支持MP4、WebM等视频格式链接</p>
            </div>

            {/* 价格设置 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  课程价格 *
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  placeholder="0.05"
                  step="0.001"
                  min="0"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">设置课程售价，最小0.001</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  币种 *
                </label>
                <select
                  name="currency"
                  value={formData.currency}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  {currencies.map(currency => (
                    <option key={currency.value} value={currency.value}>
                      {currency.label}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">选择课程定价币种</p>
              </div>
            </div>

            {/* 提交按钮 */}
            <div className="pt-6">
              <button
                type="submit"
                disabled={!isFormValid() || isSubmitting}
                className={`w-full py-3 px-6 rounded-lg font-medium transition-all duration-200 ${
                  isFormValid() && !isSubmitting
                    ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:from-blue-600 hover:to-purple-700 shadow-lg hover:shadow-xl'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
              >
                {isSubmitting ? (
                  <div className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    创建中...
                  </div>
                ) : (
                  '创建课程'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateCourse;
