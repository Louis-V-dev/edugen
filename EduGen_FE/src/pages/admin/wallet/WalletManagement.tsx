import { useEffect, useState } from 'react';
import { RefreshCcw, Coins, Zap, CreditCard } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { Card } from '../../../components/common/Card';
import { Input } from '../../../components/common/Input';
import { useWallet } from '../../../hooks/useWallet';
import { useAuthStore } from '../../../store/useAuthStore';
import type { WalletTransaction } from '../../../types';
import { notify } from '../../../components/common/Toast';
import { useSearchParams } from 'react-router-dom';

export const WalletManagement = () => {
  const {
    wallet,
    transactions,
    fetchMyWallet,
    exchangePoints,
    createPayment,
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

  const userRole = useAuthStore((state) => state.user?.role);
  const isStudent = userRole === 'STUDENT';
  const isTeacher = userRole === 'TEACHER';
  const [searchParams, setSearchParams] = useSearchParams();

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isExchangeModalOpen, setIsExchangeModalOpen] = useState(false);
  const [isPurchaseModalOpen, setIsPurchaseModalOpen] = useState(false);
  const [exchangeAmount, setExchangeAmount] = useState('');
  const [purchaseAmount, setPurchaseAmount] = useState('');
  const [purchaseDescription, setPurchaseDescription] = useState('');
  const [isExchanging, setIsExchanging] = useState(false);
  const [isPurchasing, setIsPurchasing] = useState(false);

  // Giá token: 1,500 VNĐ/token (Option 2)
  const TOKEN_PRICE_VND = 1500;

  // Tính số tiền tự động từ số token
  const calculateAmount = (tokens: number): number => {
    return tokens * TOKEN_PRICE_VND;
  };

  useEffect(() => {
    fetchMyWallet();
    fetchTransactionHistory(0, 10);
  }, [fetchMyWallet, fetchTransactionHistory]);

  // Xử lý callback từ VNPay
  useEffect(() => {
    const paymentStatus = searchParams.get('payment');
    if (paymentStatus === 'success') {
      notify.success('Thanh toán thành công! Token đã được nạp vào ví.');
      setSearchParams({});
      fetchMyWallet();
      fetchTransactionHistory(page, size);
    } else if (paymentStatus === 'failed') {
      notify.error('Thanh toán thất bại. Vui lòng thử lại.');
      setSearchParams({});
    } else if (paymentStatus === 'cancelled') {
      notify.info('Bạn đã hủy thanh toán. Vui lòng thử lại nếu muốn mua token.');
      setSearchParams({});
      // Tự động mở lại modal nhập số token
      setIsPurchaseModalOpen(true);
    } else if (paymentStatus === 'error') {
      notify.error('Có lỗi xảy ra trong quá trình thanh toán.');
      setSearchParams({});
    }
  }, [searchParams, setSearchParams, fetchMyWallet, fetchTransactionHistory, page, size]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchMyWallet();
    await fetchTransactionHistory(page, size);
    setIsRefreshing(false);
  };

  const handleExchange = async () => {
    const points = parseFloat(exchangeAmount);
    if (isNaN(points) || points <= 0) {
      notify.error('Vui lòng nhập số điểm hợp lệ');
      return;
    }

    if (!wallet || wallet.points < points) {
      notify.error('Không đủ điểm để đổi');
      return;
    }

    if (points < 10) {
      notify.error('Số điểm tối thiểu để đổi là 10 điểm');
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

  const handlePurchase = async () => {
    const tokens = parseInt(purchaseAmount);
    if (isNaN(tokens) || tokens <= 0) {
      notify.error('Vui lòng nhập số token hợp lệ');
      return;
    }

    // Tự động tính số tiền từ số token
    const amount = calculateAmount(tokens);
    if (amount < 1000) {
      notify.error('Số tiền tối thiểu là 1,000 VNĐ (tối thiểu 1 token)');
      return;
    }

    setIsPurchasing(true);
    try {
      const response = await createPayment(tokens, amount, purchaseDescription || undefined);
      if (response.success && response.data?.paymentUrl) {
        // Redirect đến VNPay
        window.location.href = response.data.paymentUrl;
      } else {
        // Nếu không có paymentUrl, hiển thị lỗi
        const errorMessage = response.error || 'Không thể tạo đơn hàng thanh toán. Vui lòng thử lại.';
        notify.error(errorMessage);
      }
    } catch (error: any) {
      console.error('Error creating payment:', error);
      const errorMessage = error?.response?.data?.message || error?.message || 'Có lỗi xảy ra khi tạo đơn hàng thanh toán. Vui lòng thử lại.';
      notify.error(errorMessage);
    } finally {
      setIsPurchasing(false);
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
      case 'PURCHASE_TOKENS':
        return 'Mua token';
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
      case 'PURCHASE_TOKENS':
        return 'text-indigo-600 bg-indigo-50';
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
          <h1 className="text-3xl font-bold text-gray-900">Quản lý Ví</h1>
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
        <div className={`grid grid-cols-1 ${isStudent ? 'md:grid-cols-2' : 'md:grid-cols-1'} gap-6`}>
          {/* Chỉ hiển thị điểm tích lũy cho học sinh */}
          {isStudent && (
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
          )}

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

      {/* Exchange Points Button - Only for Students */}
      {isStudent && wallet && wallet.points >= 10 && (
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

      {/* Purchase Tokens Button - Only for Teachers */}
      {isTeacher && (
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Mua token AI</h3>
              <p className="text-sm text-gray-600 mt-1">
                Thanh toán qua VNPay để mua token AI
              </p>
            </div>
            <Button
              variant="primary"
              onClick={() => setIsPurchaseModalOpen(true)}
              className="flex items-center gap-2"
            >
              <CreditCard className="w-4 h-4" />
              Mua token qua VNPay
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

      {/* Purchase Tokens Modal - Only for Teachers (VNPay only) */}
      {isPurchaseModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Mua token AI</h2>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600 mb-2">
                  Token hiện có: <span className="font-semibold">{wallet?.aiTokens.toLocaleString('vi-VN')} token</span>
                </p>
                <p className="text-sm text-gray-600 mb-4">
                  Thanh toán qua VNPay để mua token AI
                </p>
              </div>

              <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                <div className="flex items-center gap-2 mb-2">
                  <CreditCard className="w-5 h-5 text-blue-600" />
                  <span className="text-sm font-semibold text-blue-900">Thanh toán qua VNPay</span>
                </div>
                <p className="text-xs text-blue-700">
                  Giáo viên bắt buộc phải thanh toán qua VNPay để mua token
                </p>
              </div>

              <Input
                type="number"
                label="Số token muốn mua"
                placeholder="Nhập số token (tối thiểu 1)"
                value={purchaseAmount}
                onChange={(e) => setPurchaseAmount(e.target.value)}
                min={1}
              />

              {/* Hiển thị số tiền tự động tính */}
              {purchaseAmount && !isNaN(parseInt(purchaseAmount)) && parseInt(purchaseAmount) > 0 && (
                <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                  <p className="text-sm text-gray-700">
                    Giá: <span className="font-semibold text-blue-600">{TOKEN_PRICE_VND.toLocaleString('vi-VN')} VNĐ/token</span>
                  </p>
                  <p className="text-sm text-gray-700 mt-1">
                    Tổng tiền: <span className="font-semibold text-blue-600 text-lg">{calculateAmount(parseInt(purchaseAmount)).toLocaleString('vi-VN')} VNĐ</span>
                  </p>
                </div>
              )}

              <Input
                type="text"
                label="Mô tả (tùy chọn)"
                placeholder="Ví dụ: Mua token để tạo giáo án"
                value={purchaseDescription}
                onChange={(e) => setPurchaseDescription(e.target.value)}
              />

              {purchaseAmount && !isNaN(parseInt(purchaseAmount)) && parseInt(purchaseAmount) > 0 && (
                <div className="bg-green-50 p-3 rounded-lg border border-green-200">
                  <p className="text-sm text-gray-700">
                    Bạn sẽ mua: <span className="font-semibold text-green-600">{purchaseAmount} token</span>
                  </p>
                  <p className="text-sm text-gray-700 mt-1">
                    Số tiền: <span className="font-semibold text-green-600">{calculateAmount(parseInt(purchaseAmount)).toLocaleString('vi-VN')} VNĐ</span>
                  </p>
                </div>
              )}

              <div className="flex gap-3 justify-end">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsPurchaseModalOpen(false);
                    setPurchaseAmount('');
                    setPurchaseDescription('');
                  }}
                  disabled={isPurchasing}
                >
                  Hủy
                </Button>
                <Button
                  variant="primary"
                  onClick={handlePurchase}
                  loading={isPurchasing}
                  disabled={
                    !purchaseAmount || 
                    parseInt(purchaseAmount) < 1
                  }
                  className="flex items-center gap-2"
                >
                  <CreditCard className="w-4 h-4" />
                  Thanh toán VNPay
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



