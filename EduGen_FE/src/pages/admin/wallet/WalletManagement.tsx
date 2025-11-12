import { useEffect, useState } from 'react';
import { RefreshCcw, Coins, Zap } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { Card } from '../../../components/common/Card';
import { Input } from '../../../components/common/Input';
import { useWallet } from '../../../hooks/useWallet';
import type { WalletTransaction } from '../../../types';

export const WalletManagement = () => {
  const {
    wallet,
    transactions,
    fetchMyWallet,
    exchangePoints,
    fetchTransactionHistory,
    isLoading,
    error,
    total,
    page,
    size,
    totalPages,
    changePage,
    changeSize,
    clearError,
  } = useWallet();

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isExchangeModalOpen, setIsExchangeModalOpen] = useState(false);
  const [exchangeAmount, setExchangeAmount] = useState('');
  const [isExchanging, setIsExchanging] = useState(false);

  useEffect(() => {
    fetchMyWallet();
    fetchTransactionHistory(0, 10);
  }, [fetchMyWallet, fetchTransactionHistory]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchMyWallet();
    await fetchTransactionHistory(page, size);
    setIsRefreshing(false);
  };

  const handleExchange = async () => {
    const points = parseFloat(exchangeAmount);
    if (isNaN(points) || points <= 0) {
      alert('Vui lòng nhập số điểm hợp lệ');
      return;
    }

    if (!wallet || wallet.points < points) {
      alert('Không đủ điểm để đổi');
      return;
    }

    if (points < 10) {
      alert('Số điểm tối thiểu để đổi là 10 điểm');
      return;
    }

    setIsExchanging(true);
    try {
      const response = await exchangePoints({ points });
      if (response.success) {
        setIsExchangeModalOpen(false);
        setExchangeAmount('');
        await fetchMyWallet();
        await fetchTransactionHistory(page, size);
      }
    } finally {
      setIsExchanging(false);
    }
  };

  const getTransactionTypeLabel = (type: string) => {
    switch (type) {
      case 'EARN_POINTS':
        return 'Tích điểm';
      case 'EXCHANGE_POINTS':
        return 'Đổi điểm';
      case 'USE_TOKEN':
        return 'Sử dụng token';
      case 'GRANT_TOKENS':
        return 'Admin cấp token';
      default:
        return type;
    }
  };

  const getTransactionTypeColor = (type: string) => {
    switch (type) {
      case 'EARN_POINTS':
        return 'text-green-600 bg-green-50';
      case 'EXCHANGE_POINTS':
        return 'text-blue-600 bg-blue-50';
      case 'USE_TOKEN':
        return 'text-purple-600 bg-purple-50';
      case 'GRANT_TOKENS':
        return 'text-orange-600 bg-orange-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quản lý Wallet</h1>
          <p className="mt-2 text-sm text-gray-600">
            Xem điểm tích lũy, token AI và lịch sử giao dịch
          </p>
        </div>
        <Button
          variant="outline"
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="flex items-center gap-2"
        >
          <RefreshCcw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          Làm mới
        </Button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
          <button onClick={clearError} className="ml-2 underline">
            Đóng
          </button>
        </div>
      )}

      {/* Wallet Info Cards */}
      {wallet && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 text-gray-600 mb-2">
                  <Coins className="w-5 h-5" />
                  <span className="text-sm font-medium">Điểm tích lũy</span>
                </div>
                <p className="text-3xl font-bold text-gray-900">
                  {wallet.points.toLocaleString('vi-VN')}
                </p>
                <p className="text-sm text-gray-500 mt-1">điểm</p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 text-gray-600 mb-2">
                  <Zap className="w-5 h-5" />
                  <span className="text-sm font-medium">Token AI</span>
                </div>
                <p className="text-3xl font-bold text-gray-900">
                  {wallet.aiTokens.toLocaleString('vi-VN')}
                </p>
                <p className="text-sm text-gray-500 mt-1">token</p>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Exchange Points Button */}
      {wallet && wallet.points >= 10 && (
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Đổi điểm lấy token AI</h3>
              <p className="text-sm text-gray-600 mt-1">
                Tỷ lệ: 10 điểm = 1 token AI
              </p>
            </div>
            <Button
              variant="primary"
              onClick={() => setIsExchangeModalOpen(true)}
            >
              Đổi điểm
            </Button>
          </div>
        </Card>
      )}

      {/* Exchange Modal */}
      {isExchangeModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Đổi điểm lấy token AI</h2>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600 mb-2">
                  Điểm hiện có: <span className="font-semibold">{wallet?.points.toLocaleString('vi-VN')} điểm</span>
                </p>
                <p className="text-sm text-gray-600 mb-4">
                  Tỷ lệ: 10 điểm = 1 token AI
                </p>
              </div>
              <Input
                type="number"
                label="Số điểm muốn đổi"
                placeholder="Nhập số điểm (tối thiểu 10)"
                value={exchangeAmount}
                onChange={(e) => setExchangeAmount(e.target.value)}
                min={10}
                step={10}
              />
              {exchangeAmount && !isNaN(parseFloat(exchangeAmount)) && (
                <div className="bg-blue-50 p-3 rounded-lg">
                  <p className="text-sm text-gray-700">
                    Bạn sẽ nhận được: <span className="font-semibold text-blue-600">
                      {Math.floor(parseFloat(exchangeAmount) / 10)} token AI
                    </span>
                  </p>
                </div>
              )}
              <div className="flex gap-3 justify-end">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsExchangeModalOpen(false);
                    setExchangeAmount('');
                  }}
                  disabled={isExchanging}
                >
                  Hủy
                </Button>
                <Button
                  variant="primary"
                  onClick={handleExchange}
                  loading={isExchanging}
                  disabled={!exchangeAmount || parseFloat(exchangeAmount) < 10}
                >
                  Xác nhận
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Transaction History */}
      <Card>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-900">Lịch sử giao dịch</h2>
          <span className="text-sm text-gray-600">
            Tổng: {total} giao dịch
          </span>
        </div>

        {isLoading && transactions.length === 0 ? (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            <p className="mt-2 text-gray-600">Đang tải...</p>
          </div>
        ) : transactions.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            Chưa có giao dịch nào
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Thời gian</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Loại</th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Điểm</th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Token</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Mô tả</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((transaction) => (
                    <tr key={transaction.transactionId} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 text-sm text-gray-600">
                        {formatDate(transaction.createdAt)}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getTransactionTypeColor(transaction.transactionType)}`}>
                          {getTransactionTypeLabel(transaction.transactionType)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-right">
                        {transaction.pointsChange !== 0 && (
                          <span className={transaction.pointsChange > 0 ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'}>
                            {transaction.pointsChange > 0 ? '+' : ''}{transaction.pointsChange.toLocaleString('vi-VN')}
                          </span>
                        )}
                        {transaction.pointsChange === 0 && (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-sm text-right">
                        {transaction.tokensChange !== 0 && (
                          <span className={transaction.tokensChange > 0 ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'}>
                            {transaction.tokensChange > 0 ? '+' : ''}{transaction.tokensChange}
                          </span>
                        )}
                        {transaction.tokensChange === 0 && (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600">
                        {transaction.description || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200">
                <div className="text-sm text-gray-600">
                  Trang {page + 1} / {totalPages}
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => changePage(page - 1)}
                    disabled={page === 0}
                  >
                    Trước
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => changePage(page + 1)}
                    disabled={page >= totalPages - 1}
                  >
                    Sau
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  );
};



