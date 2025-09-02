import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Provider } from 'jotai';
import HomePage from './pages/HomePage';
import CourseMarket from './pages/CourseMarket';
import CreateCourse from './pages/CreateCourse';
import FinanceCenter from './pages/FinanceCenter';
import UserProfile from './pages/UserProfile';
import Navigation from './components/Navigation';
import CourseInitializer from './components/CourseInitializer';

function App() {
  const [walletAddress, setWalletAddress] = useState('');
  const [walletNetwork, setWalletNetwork] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // 检查MetaMask是否已连接
  useEffect(() => {
    checkWalletConnection();
  }, []);

  const checkWalletConnection = async () => {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
          setWalletAddress(accounts[0]);
          const networkId = await window.ethereum.request({ method: 'net_version' });
          setWalletNetwork(parseInt(networkId));
        }
      } catch (error) {
        console.error('检查钱包连接失败:', error);
      }
    }
  };

  const connectWallet = async () => {
    if (typeof window.ethereum === 'undefined') {
      alert('请安装MetaMask钱包!');
      return;
    }

    setIsConnecting(true);
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      setWalletAddress(accounts[0]);
      const networkId = await window.ethereum.request({ method: 'net_version' });
      setWalletNetwork(parseInt(networkId));
    } catch (error) {
      console.error('连接钱包失败:', error);
      alert('连接钱包失败，请重试');
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectWallet = () => {
    setWalletAddress('');
    setWalletNetwork(null);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <Provider>
      <Router>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
          {/* 课程数据初始化 */}
          <CourseInitializer />
          
          {/* 头部导航 */}
          <Navigation
            walletAddress={walletAddress}
            walletNetwork={walletNetwork}
            isConnecting={isConnecting}
            isMobileMenuOpen={isMobileMenuOpen}
            setIsMobileMenuOpen={setIsMobileMenuOpen}
            connectWallet={connectWallet}
            disconnectWallet={disconnectWallet}
            closeMobileMenu={closeMobileMenu}
          />

          {/* 路由内容 */}
          <Routes>
            <Route 
              path="/" 
              element={
                <HomePage 
                  walletAddress={walletAddress}
                />
              } 
            />
            <Route path="/market" element={<CourseMarket />} />
            <Route path="/create" element={<CreateCourse />} />
            <Route path="/finance" element={<FinanceCenter />} />
            <Route path="/profile" element={<UserProfile />} />
          </Routes>
        </div>
      </Router>
    </Provider>
  );
}

export default App;
