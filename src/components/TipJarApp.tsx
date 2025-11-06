'use client';

// 이 부분 추가! (import 전에)
declare global {
  interface Window {
    ethereum?: any;
  }
}

import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { CONTRACT_ADDRESS, STUDENT_INFO } from '@/lib/constants';
import ABI from '@/lib/abi.json';

export default function TipJarApp() {
  const [account, setAccount] = useState<string>('');
  const [balance, setBalance] = useState<string>('0');
  const [totalTips, setTotalTips] = useState<string>('0');
  const [tipsCount, setTipsCount] = useState<string>('0');
  const [message, setMessage] = useState<string>('');
  const [tipAmount, setTipAmount] = useState<string>('0.01');
  const [loading, setLoading] = useState<boolean>(false);
  const [owner, setOwner] = useState<string>('');

  // MetaMask 연결
  const connectWallet = async () => {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const accounts = await window.ethereum.request({
          method: 'eth_requestAccounts',
        });
        setAccount(accounts[0]);
        loadContractData();
      } catch (error) {
        console.error('연결 실패:', error);
        alert('MetaMask 연결에 실패했습니다.');
      }
    } else {
      alert('MetaMask를 설치해주세요!');
    }
  };

  // 컨트랙트 데이터 로드
  const loadContractData = async () => {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const provider = new ethers.BrowserProvider(window.ethereum);
        const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, provider);

        const ownerAddress = await contract.owner();
        const balance = await contract.getBalance();
        const total = await contract.totalTips();
        const count = await contract.getTipsCount();

        setOwner(ownerAddress);
        setBalance(ethers.formatEther(balance));
        setTotalTips(ethers.formatEther(total));
        setTipsCount(count.toString());
      } catch (error) {
        console.error('데이터 로드 실패:', error);
      }
    }
  };

  // 팁 보내기
  const sendTip = async () => {
    if (!account) {
      alert('먼저 지갑을 연결해주세요!');
      return;
    }

    if (!message.trim()) {
      alert('메시지를 입력해주세요!');
      return;
    }

    setLoading(true);
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);

      const tx = await contract.sendTip(message, {
        value: ethers.parseEther(tipAmount),
      });

      await tx.wait();
      alert('팁 전송 성공! 🎉');
      setMessage('');
      loadContractData();
    } catch (error: any) {
      console.error('팁 전송 실패:', error);
      alert('팁 전송에 실패했습니다: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // 출금 (owner만 가능)
  const withdraw = async () => {
    if (!account) {
      alert('먼저 지갑을 연결해주세요!');
      return;
    }

    setLoading(true);
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);

      const tx = await contract.withdraw();
      await tx.wait();
      alert('출금 성공! 💰');
      loadContractData();
    } catch (error: any) {
      console.error('출금 실패:', error);
      alert('출금에 실패했습니다: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (account) {
      loadContractData();
    }
  }, [account]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500 via-pink-500 to-red-500 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* 학생 정보 */}
        <div className="bg-white rounded-lg shadow-2xl p-8 mb-8">
          <h1 className="text-4xl font-bold text-center text-gray-800 mb-2">
            🎁 TipJar App
          </h1>
          <p className="text-center text-gray-600 text-lg">
            {STUDENT_INFO.id} - {STUDENT_INFO.name}
          </p>
        </div>

        {/* 지갑 연결 */}
        {!account ? (
          <div className="bg-white rounded-lg shadow-2xl p-8 text-center">
            <button
              onClick={connectWallet}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-8 rounded-lg text-xl transition duration-300"
            >
              🦊 MetaMask 연결
            </button>
          </div>
        ) : (
          <>
            {/* 계정 정보 */}
            <div className="bg-white rounded-lg shadow-2xl p-6 mb-8">
              <p className="text-sm text-gray-600">연결된 계정</p>
              <p className="font-mono text-sm break-all">{account}</p>
            </div>

            {/* 통계 */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white rounded-lg shadow-xl p-6">
                <p className="text-gray-600 text-sm mb-2">컨트랙트 잔액</p>
                <p className="text-3xl font-bold text-purple-600">
                  {balance} ETH
                </p>
              </div>
              <div className="bg-white rounded-lg shadow-xl p-6">
                <p className="text-gray-600 text-sm mb-2">총 받은 팁</p>
                <p className="text-3xl font-bold text-pink-600">
                  {totalTips} ETH
                </p>
              </div>
              <div className="bg-white rounded-lg shadow-xl p-6">
                <p className="text-gray-600 text-sm mb-2">팁 개수</p>
                <p className="text-3xl font-bold text-red-600">
                  {tipsCount}개
                </p>
              </div>
            </div>

            {/* 팁 보내기 */}
            <div className="bg-white rounded-lg shadow-2xl p-8 mb-8">
              <h2 className="text-2xl font-bold mb-6 text-gray-800">
                💝 팁 보내기
              </h2>
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">금액 (ETH)</label>
                <input
                  type="number"
                  step="0.001"
                  value={tipAmount}
                  onChange={(e) => setTipAmount(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="0.01"
                />
              </div>
              <div className="mb-6">
                <label className="block text-gray-700 mb-2">메시지</label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  rows={3}
                  placeholder="응원 메시지를 남겨주세요!"
                />
              </div>
              <button
                onClick={sendTip}
                disabled={loading}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold py-4 px-6 rounded-lg transition duration-300 disabled:opacity-50"
              >
                {loading ? '전송 중...' : '💸 팁 보내기'}
              </button>
            </div>

            {/* 출금 (Owner만) */}
            {account.toLowerCase() === owner.toLowerCase() && (
              <div className="bg-white rounded-lg shadow-2xl p-8">
                <h2 className="text-2xl font-bold mb-4 text-gray-800">
                  🏦 Owner 전용
                </h2>
                <button
                  onClick={withdraw}
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white font-bold py-4 px-6 rounded-lg transition duration-300 disabled:opacity-50"
                >
                  {loading ? '출금 중...' : '💰 전액 출금'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}