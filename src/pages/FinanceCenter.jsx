import React, { useState, useEffect } from 'react';

const FinanceCenter = () => {
  const [selectedTab, setSelectedTab] = useState('overview');
  const [userBalance, setUserBalance] = useState({
    totalValue: '12.5678',
    totalEarnings: '2.3456',
    totalStaked: '8.9012'
  });

  const [defiProducts, setDefiProducts] = useState([]);
  const [userPositions, setUserPositions] = useState([]);
  const [loading, setLoading] = useState(true);

  // 模拟DeFi产品数据
  const mockDefiProducts = [
    {
      id: 1,
      name: 'ETH质押池',
      protocol: 'Lido',
      apy: '4.2%',
      tvl: '1,234,567 ETH',
      risk: 'low',
      description: '以太坊2.0质押，获得稳定收益',
      minAmount: '0.1 ETH',
      lockPeriod: '无锁定期',
      icon: '🔷'
    },
    {
      id: 2,
      name: 'USDC借贷池',
      protocol: 'Compound',
      apy: '3.8%',
      tvl: '456,789,012 USDC',
      risk: 'low',
      description: '稳定币借贷，低风险稳定收益',
      minAmount: '100 USDC',
      lockPeriod: '无锁定期',
      icon: '💰'
    },
    {
      id: 3,
      name: 'ETH-USDC LP',
      protocol: 'Uniswap V3',
      apy: '12.5%',
      tvl: '89,012,345 USD',
      risk: 'medium',
      description: '提供流动性获得交易手续费分成',
      minAmount: '0.5 ETH + 1000 USDC',
      lockPeriod: '无锁定期',
      icon: '🔄'
    },
    {
      id: 4,
      name: 'BTC收益农场',
      protocol: 'Yearn Finance',
      apy: '8.9%',
      tvl: '12,345 BTC',
      risk: 'medium',
      description: '自动化策略优化BTC收益',
      minAmount: '0.01 BTC',
      lockPeriod: '7天',
      icon: '🌾'
    },
    {
      id: 5,
      name: '高收益策略池',
      protocol: 'Alpha Homora',
      apy: '25.6%',
      tvl: '5,678,901 USD',
      risk: 'high',
      description: '杠杆挖矿策略，高风险高收益',
      minAmount: '1000 USD',
      lockPeriod: '30天',
      icon: '⚡'
    }
  ];

  // 模拟用户持仓数据
  const mockUserPositions = [
    {
      id: 1,
      productName: 'ETH质押池',
      protocol: 'Lido',
      amount: '2.5 ETH',
      value: '$4,250.00',
      earnings: '+$125.50',
      apy: '4.2%',
      status: 'active',
      startDate: '2024-01-15'
    },
    {
      id: 2,
      productName: 'USDC借贷池',
      protocol: 'Compound',
      amount: '5000 USDC',
      value: '$5,000.00',
      earnings: '+$87.32',
      apy: '3.8%',
      status: 'active',
      startDate: '2024-01-20'
    },
    {
      id: 3,
      productName: 'ETH-USDC LP',
      protocol: 'Uniswap V3',
      amount: '1.2 ETH + 2040 USDC',
      value: '$4,080.00',
      earnings: '+$234.56',
      apy: '12.5%',
      status: 'active',
      startDate: '2024-02-01'
    }
  ];

  useEffect(() => {
    // 模拟加载数据
    setTimeout(() => {
      setDefiProducts(mockDefiProducts);
      setUserPositions(mockUserPositions);
      setLoading(false);
    }, 1000);
  }, []);

  const handleInvest = (product) => {
    alert(`准备投资: ${product.name}\nAPY: ${product.apy}\n最小金额: ${product.minAmount}\n\n请确保已连接钱包并有足够余额！`);
  };

  const handleWithdraw = (position) => {
    alert(`准备提取: ${position.productName}\n当前价值: ${position.value}\n收益: ${position.earnings}`);
  };

  const getRiskColor = (risk) => {
    switch (risk) {
      case 'low': return 'text-green-600 bg-green-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'high': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getRiskLabel = (risk) => {
    switch (risk) {
      case 'low': return '低风险';
      case 'medium': return '中风险';
      case 'high': return '高风险';
      default: return '未知';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-xl text-gray-600">加载理财数据中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 页面标题 */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">理财中心</h1>
          <p className="text-xl text-gray-600">
            探索DeFi世界，让你的加密资产增值
          </p>
        </div>

        {/* 资产概览卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm font-medium">总资产价值</p>
                <p className="text-3xl font-bold">{userBalance.totalValue} ETH</p>
                <p className="text-blue-100 text-sm mt-1">≈ $21,345.67</p>
              </div>
              <div className="text-4xl opacity-80">💎</div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm font-medium">累计收益</p>
                <p className="text-3xl font-bold">+{userBalance.totalEarnings} ETH</p>
                <p className="text-green-100 text-sm mt-1">≈ +$3,987.23</p>
              </div>
              <div className="text-4xl opacity-80">📈</div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm font-medium">质押总量</p>
                <p className="text-3xl font-bold">{userBalance.totalStaked} ETH</p>
                <p className="text-purple-100 text-sm mt-1">≈ $15,123.45</p>
              </div>
              <div className="text-4xl opacity-80">🔒</div>
            </div>
          </div>
        </div>

        {/* 标签页导航 */}
        <div className="bg-white rounded-lg shadow-md mb-8">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex">
              <button
                onClick={() => setSelectedTab('overview')}
                className={`py-4 px-6 border-b-2 font-medium text-sm ${
                  selectedTab === 'overview'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                投资产品
              </button>
              <button
                onClick={() => setSelectedTab('positions')}
                className={`py-4 px-6 border-b-2 font-medium text-sm ${
                  selectedTab === 'positions'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                我的持仓
              </button>
            </nav>
          </div>

          <div className="p-6">
            {/* 投资产品标签页 */}
            {selectedTab === 'overview' && (
              <div>
                <div className="mb-6">
                  <h2 className="text-2xl font-semibold text-gray-900 mb-2">DeFi投资产品</h2>
                  <p className="text-gray-600">选择适合你的DeFi产品开始理财</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {defiProducts.map(product => (
                    <div key={product.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center">
                          <div className="text-2xl mr-3">{product.icon}</div>
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900">{product.name}</h3>
                            <p className="text-sm text-gray-500">{product.protocol}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-green-600">{product.apy}</div>
                          <div className="text-xs text-gray-500">年化收益率</div>
                        </div>
                      </div>

                      <p className="text-gray-600 text-sm mb-4">{product.description}</p>

                      <div className="space-y-2 mb-4">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500">TVL:</span>
                          <span className="font-medium">{product.tvl}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500">最小投资:</span>
                          <span className="font-medium">{product.minAmount}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500">锁定期:</span>
                          <span className="font-medium">{product.lockPeriod}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500">风险级别:</span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskColor(product.risk)}`}>
                            {getRiskLabel(product.risk)}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleInvest(product)}
                        className="w-full py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-medium rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-200"
                      >
                        立即投资
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 我的持仓标签页 */}
            {selectedTab === 'positions' && (
              <div>
                <div className="mb-6">
                  <h2 className="text-2xl font-semibold text-gray-900 mb-2">我的持仓</h2>
                  <p className="text-gray-600">管理你的DeFi投资组合</p>
                </div>

                {userPositions.length > 0 ? (
                  <div className="space-y-4">
                    {userPositions.map(position => (
                      <div key={position.id} className="border border-gray-200 rounded-lg p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900">{position.productName}</h3>
                            <p className="text-sm text-gray-500">{position.protocol} • 开始时间: {position.startDate}</p>
                          </div>
                          <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                            position.status === 'active' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {position.status === 'active' ? '活跃' : '已结束'}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                          <div>
                            <p className="text-sm text-gray-500">投资金额</p>
                            <p className="font-semibold">{position.amount}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">当前价值</p>
                            <p className="font-semibold">{position.value}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">累计收益</p>
                            <p className="font-semibold text-green-600">{position.earnings}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500">年化收益率</p>
                            <p className="font-semibold">{position.apy}</p>
                          </div>
                        </div>

                        <div className="flex space-x-3">
                          <button
                            onClick={() => handleWithdraw(position)}
                            className="px-4 py-2 bg-red-100 text-red-700 font-medium rounded-lg hover:bg-red-200 transition-colors"
                          >
                            提取
                          </button>
                          <button className="px-4 py-2 bg-blue-100 text-blue-700 font-medium rounded-lg hover:bg-blue-200 transition-colors">
                            追加投资
                          </button>
                          <button className="px-4 py-2 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors">
                            查看详情
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">📊</div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">暂无投资记录</h3>
                    <p className="text-gray-500 mb-6">开始你的第一笔DeFi投资吧！</p>
                    <button
                      onClick={() => setSelectedTab('overview')}
                      className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-medium rounded-lg hover:from-blue-600 hover:to-purple-700"
                    >
                      浏览投资产品
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* 风险提示 */}
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-md">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">投资风险提示</h3>
              <div className="mt-2 text-sm text-yellow-700">
                <p>
                  DeFi投资存在智能合约风险、市场波动风险等。请仔细评估风险承受能力，理性投资。
                  过往业绩不代表未来表现，投资有风险，入市需谨慎。
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FinanceCenter;
