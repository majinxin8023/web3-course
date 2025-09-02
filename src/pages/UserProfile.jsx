import React, { useState, useEffect } from 'react';

const UserProfile = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [userInfo, setUserInfo] = useState({
    name: '',
    email: '',
    bio: '',
    avatar: '',
    walletAddress: '0x1234...5678',
    joinDate: '2024-01-15',
    totalCourses: 5,
    totalStudents: 1234,
    totalEarnings: '2.5 ETH'
  });

  const [myCourses, setMyCourses] = useState([]);
  const [purchasedCourses, setPurchasedCourses] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);

  // 模拟我创建的课程
  const mockMyCourses = [
    {
      id: 1,
      title: 'Solidity智能合约开发基础',
      students: 1234,
      earnings: '1.2 ETH',
      rating: 4.8,
      status: 'published',
      createdAt: '2024-01-20',
      thumbnail: '🔷'
    },
    {
      id: 2,
      title: 'DeFi协议深度解析',
      students: 856,
      earnings: '0.8 ETH',
      rating: 4.9,
      status: 'published',
      createdAt: '2024-02-01',
      thumbnail: '💰'
    },
    {
      id: 3,
      title: 'Web3前端开发实践',
      students: 0,
      earnings: '0 ETH',
      rating: 0,
      status: 'draft',
      createdAt: '2024-02-15',
      thumbnail: '⚡'
    }
  ];

  // 模拟购买的课程
  const mockPurchasedCourses = [
    {
      id: 4,
      title: 'NFT创作与交易实战',
      instructor: 'Carol Li',
      progress: 75,
      purchaseDate: '2024-01-25',
      price: '0.03 ETH',
      status: 'in_progress',
      thumbnail: '🎨'
    },
    {
      id: 5,
      title: '加密货币投资策略',
      instructor: 'Eva Liu',
      progress: 100,
      purchaseDate: '2024-01-10',
      price: '0.04 ETH',
      status: 'completed',
      thumbnail: '📊'
    },
    {
      id: 6,
      title: '区块链安全审计',
      instructor: 'Frank Wu',
      progress: 30,
      purchaseDate: '2024-02-10',
      price: '0.10 ETH',
      status: 'in_progress',
      thumbnail: '🔒'
    }
  ];

  // 模拟成就数据
  const mockAchievements = [
    {
      id: 1,
      title: '优秀讲师',
      description: '课程评分达到4.8分以上',
      icon: '🏆',
      earned: true,
      earnedDate: '2024-02-01'
    },
    {
      id: 2,
      title: '学习达人',
      description: '完成5门课程学习',
      icon: '📚',
      earned: true,
      earnedDate: '2024-01-30'
    },
    {
      id: 3,
      title: '社区贡献者',
      description: '帮助1000名学生学习',
      icon: '🤝',
      earned: true,
      earnedDate: '2024-02-05'
    },
    {
      id: 4,
      title: '创新先锋',
      description: '发布10门原创课程',
      icon: '🚀',
      earned: false,
      progress: 3
    },
    {
      id: 5,
      title: 'DeFi专家',
      description: '在DeFi领域获得专业认证',
      icon: '💎',
      earned: false,
      progress: 60
    }
  ];

  useEffect(() => {
    // 模拟加载数据
    setTimeout(() => {
      setMyCourses(mockMyCourses);
      setPurchasedCourses(mockPurchasedCourses);
      setAchievements(mockAchievements);
      setLoading(false);
    }, 1000);
  }, []);

  const handleSaveProfile = () => {
    setIsEditing(false);
    alert('个人信息已保存！');
  };

  const handleCourseAction = (courseId, action) => {
    switch (action) {
      case 'edit':
        alert(`编辑课程 ID: ${courseId}`);
        break;
      case 'view_stats':
        alert(`查看课程 ${courseId} 的统计数据`);
        break;
      case 'continue':
        alert(`继续学习课程 ID: ${courseId}`);
        break;
      case 'certificate':
        alert(`下载课程 ${courseId} 的完成证书`);
        break;
      default:
        break;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-xl text-gray-600">加载个人信息中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 页面标题 */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">个人中心</h1>
          <p className="text-xl text-gray-600">
            管理你的学习和教学之旅
          </p>
        </div>

        {/* 用户信息卡片 */}
        <div className="bg-white rounded-lg shadow-md p-8 mb-8">
          <div className="flex flex-col md:flex-row items-center md:items-start space-y-4 md:space-y-0 md:space-x-8">
            {/* 头像 */}
            <div className="flex-shrink-0">
              <div className="w-24 h-24 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-3xl font-bold">
                {userInfo.name ? userInfo.name.charAt(0).toUpperCase() : '👤'}
              </div>
            </div>

            {/* 用户信息 */}
            <div className="flex-1 text-center md:text-left">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-1">
                    {userInfo.name || '未设置用户名'}
                  </h2>
                  <p className="text-gray-600 mb-2">{userInfo.email || '未设置邮箱'}</p>
                  <p className="text-sm text-gray-500">
                    钱包地址: {userInfo.walletAddress} • 加入时间: {userInfo.joinDate}
                  </p>
                </div>
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className="mt-4 md:mt-0 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  {isEditing ? '取消编辑' : '编辑资料'}
                </button>
              </div>

              {userInfo.bio && (
                <p className="text-gray-700 mb-4">{userInfo.bio}</p>
              )}

              {/* 统计数据 */}
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{userInfo.totalCourses}</div>
                  <div className="text-sm text-gray-600">创建课程</div>
                </div>
                <div className="p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{userInfo.totalStudents}</div>
                  <div className="text-sm text-gray-600">学生总数</div>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">{userInfo.totalEarnings}</div>
                  <div className="text-sm text-gray-600">总收益</div>
                </div>
              </div>
            </div>
          </div>

          {/* 编辑表单 */}
          {isEditing && (
            <div className="mt-8 pt-8 border-t border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    用户名
                  </label>
                  <input
                    type="text"
                    value={userInfo.name}
                    onChange={(e) => setUserInfo(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="请输入用户名"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    邮箱
                  </label>
                  <input
                    type="email"
                    value={userInfo.email}
                    onChange={(e) => setUserInfo(prev => ({ ...prev, email: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="请输入邮箱"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    个人简介
                  </label>
                  <textarea
                    value={userInfo.bio}
                    onChange={(e) => setUserInfo(prev => ({ ...prev, bio: e.target.value }))}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="介绍一下自己..."
                  />
                </div>
              </div>
              <div className="mt-6 flex justify-end">
                <button
                  onClick={handleSaveProfile}
                  className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-medium rounded-lg hover:from-blue-600 hover:to-purple-700"
                >
                  保存更改
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 标签页导航 */}
        <div className="bg-white rounded-lg shadow-md">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex">
              <button
                onClick={() => setActiveTab('my_courses')}
                className={`py-4 px-6 border-b-2 font-medium text-sm ${
                  activeTab === 'my_courses'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                我的课程
              </button>
              <button
                onClick={() => setActiveTab('purchased')}
                className={`py-4 px-6 border-b-2 font-medium text-sm ${
                  activeTab === 'purchased'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                已购课程
              </button>
              <button
                onClick={() => setActiveTab('achievements')}
                className={`py-4 px-6 border-b-2 font-medium text-sm ${
                  activeTab === 'achievements'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                成就徽章
              </button>
            </nav>
          </div>

          <div className="p-6">
            {/* 我的课程 */}
            {activeTab === 'my_courses' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-semibold text-gray-900">我创建的课程</h2>
                  <button className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-medium rounded-lg hover:from-blue-600 hover:to-purple-700">
                    创建新课程
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {myCourses.map(course => (
                    <div key={course.id} className="border border-gray-200 rounded-lg p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className="text-3xl">{course.thumbnail}</div>
                        <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                          course.status === 'published' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {course.status === 'published' ? '已发布' : '草稿'}
                        </div>
                      </div>

                      <h3 className="text-lg font-semibold text-gray-900 mb-2">{course.title}</h3>
                      <p className="text-sm text-gray-500 mb-4">创建时间: {course.createdAt}</p>

                      {course.status === 'published' && (
                        <div className="space-y-2 mb-4">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-500">学生数量:</span>
                            <span className="font-medium">{course.students}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-500">总收益:</span>
                            <span className="font-medium text-green-600">{course.earnings}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-500">评分:</span>
                            <span className="font-medium">{course.rating} ⭐</span>
                          </div>
                        </div>
                      )}

                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleCourseAction(course.id, 'edit')}
                          className="flex-1 px-3 py-2 bg-blue-100 text-blue-700 text-sm font-medium rounded-lg hover:bg-blue-200"
                        >
                          编辑
                        </button>
                        {course.status === 'published' && (
                          <button
                            onClick={() => handleCourseAction(course.id, 'view_stats')}
                            className="flex-1 px-3 py-2 bg-green-100 text-green-700 text-sm font-medium rounded-lg hover:bg-green-200"
                          >
                            统计
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 已购课程 */}
            {activeTab === 'purchased' && (
              <div>
                <h2 className="text-2xl font-semibold text-gray-900 mb-6">已购买的课程</h2>

                <div className="space-y-4">
                  {purchasedCourses.map(course => (
                    <div key={course.id} className="border border-gray-200 rounded-lg p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center">
                          <div className="text-2xl mr-4">{course.thumbnail}</div>
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900">{course.title}</h3>
                            <p className="text-sm text-gray-500">讲师: {course.instructor} • 购买时间: {course.purchaseDate}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-semibold text-blue-600">{course.price}</div>
                          <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                            course.status === 'completed' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-blue-100 text-blue-800'
                          }`}>
                            {course.status === 'completed' ? '已完成' : '学习中'}
                          </div>
                        </div>
                      </div>

                      {/* 进度条 */}
                      <div className="mb-4">
                        <div className="flex justify-between text-sm text-gray-600 mb-1">
                          <span>学习进度</span>
                          <span>{course.progress}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${course.progress}%` }}
                          ></div>
                        </div>
                      </div>

                      <div className="flex space-x-3">
                        {course.status === 'in_progress' ? (
                          <button
                            onClick={() => handleCourseAction(course.id, 'continue')}
                            className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700"
                          >
                            继续学习
                          </button>
                        ) : (
                          <button
                            onClick={() => handleCourseAction(course.id, 'certificate')}
                            className="px-4 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700"
                          >
                            下载证书
                          </button>
                        )}
                        <button className="px-4 py-2 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200">
                          课程详情
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 成就徽章 */}
            {activeTab === 'achievements' && (
              <div>
                <h2 className="text-2xl font-semibold text-gray-900 mb-6">成就徽章</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {achievements.map(achievement => (
                    <div key={achievement.id} className={`border-2 rounded-lg p-6 ${
                      achievement.earned 
                        ? 'border-yellow-300 bg-yellow-50' 
                        : 'border-gray-200 bg-gray-50'
                    }`}>
                      <div className="text-center">
                        <div className={`text-4xl mb-3 ${achievement.earned ? '' : 'grayscale opacity-50'}`}>
                          {achievement.icon}
                        </div>
                        <h3 className={`text-lg font-semibold mb-2 ${
                          achievement.earned ? 'text-yellow-800' : 'text-gray-600'
                        }`}>
                          {achievement.title}
                        </h3>
                        <p className={`text-sm mb-4 ${
                          achievement.earned ? 'text-yellow-700' : 'text-gray-500'
                        }`}>
                          {achievement.description}
                        </p>

                        {achievement.earned ? (
                          <div className="text-xs text-yellow-600 font-medium">
                            获得时间: {achievement.earnedDate}
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <div className="text-xs text-gray-500">
                              进度: {achievement.progress}%
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-1">
                              <div 
                                className="bg-blue-500 h-1 rounded-full"
                                style={{ width: `${achievement.progress}%` }}
                              ></div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
