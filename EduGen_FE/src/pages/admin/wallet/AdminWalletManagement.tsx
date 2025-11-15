import { useEffect, useState, useMemo } from 'react';
import { RefreshCcw, Coins, Zap, Gift, Eye, X, ShoppingCart, CreditCard, Search } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '../../../components/common/Button';
import { Card } from '../../../components/common/Card';
import { Input } from '../../../components/common/Input';
import { useTeachers } from '../../../hooks/useAccounts';
import { useWallet } from '../../../hooks/useWallet';
import { useAuthStore } from '../../../store/useAuthStore';
import { walletService } from '../../../services/walletService';
import type { UserWallet, WalletTransaction, PageResponse } from '../../../types/wallet';
import type { AccountResponse } from '../../../types/account';
import { notify } from '../../../components/common/Toast';

export const AdminWalletManagement = () => {
  const { teachers, fetchTeachers, isLoading: isLoadingTeachers } = useTeachers();
  const { grantTokensForUser, createPayment, fetchMyWallet, fetchTransactionHistory } = useWallet();
  const userRole = useAuthStore((state) => state.user?.role);
  const isAdmin = userRole === 'ADMIN';
  const isTeacher = userRole === 'TEACHER';
  const isStudent = userRole === 'STUDENT';
  const [searchParams, setSearchParams] = useSearchParams();

  // Chỉ quản lý ví của giáo viên, không có tab students
  const [selectedUser, setSelectedUser] = useState<AccountResponse | null>(null);
  const [userWallet, setUserWallet] = useState<UserWallet | null>(null);
  const [userTransactions, setUserTransactions] = useState<WalletTransaction[]>([]);
  const [isLoadingWallet, setIsLoadingWallet] = useState(false);
  const [isLoadingTransactions, setIsLoadingTransactions] = useState(false);
  const [isGrantModalOpen, setIsGrantModalOpen] = useState(false);
  const [grantTokens, setGrantTokens] = useState('');
  const [grantDescription, setGrantDescription] = useState('');
  const [isGranting, setIsGranting] = useState(false);
  const [transactionPage, setTransactionPage] = useState(0);
  const [transactionSize] = useState(10);
  const [transactionTotalPages, setTransactionTotalPages] = useState(0);
  
  // State for my wallet (Teacher only)
  const [myWallet, setMyWallet] = useState<UserWallet | null>(null);
  const [myTransactions, setMyTransactions] = useState<WalletTransaction[]>([]);
  const [isLoadingMyWallet, setIsLoadingMyWallet] = useState(false);
  const [isPurchaseModalOpen, setIsPurchaseModalOpen] = useState(false);
  const [purchaseAmount, setPurchaseAmount] = useState('');
  const [purchaseDescription, setPurchaseDescription] = useState('');
  const [isPurchasing, setIsPurchasing] = useState(false);

  // Giá token: 1,500 VNĐ/token (Option 2)
  const TOKEN_PRICE_VND = 1500;

  // Tính số tiền tự động từ số token
  const calculateAmount = (tokens: number): number => {
    return tokens * TOKEN_PRICE_VND;
  };

  // Load my wallet if Teacher (học sinh không có wallet)
  useEffect(() => {
    if (isStudent) {
      notify.error('Học sinh không có wallet. Wallet chỉ dành cho giáo viên và admin.');
      return;
    }
    
    if (isTeacher) {
      loadMyWallet();
    } else if (isAdmin) {
      fetchTeachers();
    }
  }, [isAdmin, isTeacher, isStudent, fetchTeachers]);

  // Xử lý callback từ VNPay
  useEffect(() => {
    const paymentStatus = searchParams.get('payment');
    if (paymentStatus === 'success') {
      notify.success('Thanh toán thành công! Token đã được nạp vào ví.');
      setSearchParams({});
      if (isTeacher) {
        loadMyWallet();
      }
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
  }, [searchParams, setSearchParams, isTeacher]);

  const loadMyWallet = async () => {
    setIsLoadingMyWallet(true);
    try {
      const walletResponse = await walletService.getMyWallet();
      if (walletResponse.data?.success && walletResponse.data.data) {
        setMyWallet(walletResponse.data.data);
      }

      const transResponse = await walletService.getTransactionHistory(0, 10);
      if (transResponse.data?.success && transResponse.data.data) {
        const pageResponse = transResponse.data.data as PageResponse<WalletTransaction>;
        setMyTransactions(pageResponse.data || []);
        setTransactionTotalPages(pageResponse.totalPages || 0);
      }
    } catch (error: any) {
      notify.error(error.response?.data?.message || 'Không thể tải thông tin ví');
    } finally {
      setIsLoadingMyWallet(false);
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
        const errorMessage = response.error || 'Không thể tạo đơn hàng thanh toán. Vui lòng thử lại.';
        notify.error(errorMessage);
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || 'Có lỗi xảy ra khi tạo đơn hàng thanh toán. Vui lòng thử lại.';
      notify.error(errorMessage);
    } finally {
      setIsPurchasing(false);
    }
  };


  const handleViewWallet = async (user: AccountResponse) => {
    // Chỉ cho phép xem ví của giáo viên
    if (user.roleName === 'STUDENT') {
      notify.error('Học sinh không có wallet. Chỉ giáo viên mới có wallet.');
      return;
    }
    
    setSelectedUser(user);
    setIsLoadingWallet(true);
    setIsLoadingTransactions(true);
    
    try {
      // Fetch wallet
      const walletResponse = await walletService.getUserWallet(user.id);
      if (walletResponse.data?.success && walletResponse.data.data) {
        setUserWallet(walletResponse.data.data);
      }

      // Fetch transactions
      const transResponse = await walletService.getUserTransactionHistory(user.id, transactionPage, transactionSize);
      if (transResponse.data?.success && transResponse.data.data) {
        const pageResponse = transResponse.data.data as PageResponse<WalletTransaction>;
        setUserTransactions(pageResponse.data || []);
        setTransactionTotalPages(pageResponse.totalPages || 0);
      }
    } catch (error: any) {
      notify.error(error.response?.data?.message || 'Không thể tải thông tin ví');
    } finally {
      setIsLoadingWallet(false);
      setIsLoadingTransactions(false);
    }
  };

  const handleCloseDetail = () => {
    setSelectedUser(null);
    setUserWallet(null);
    setUserTransactions([]);
    setTransactionPage(0);
  };

  const handleGrantTokens = async () => {
    if (!selectedUser) return;

    const tokens = parseInt(grantTokens);
    if (isNaN(tokens) || tokens <= 0) {
      notify.error('Vui lòng nhập số token hợp lệ');
      return;
    }

    setIsGranting(true);
    try {
      const result = await grantTokensForUser(selectedUser.id, tokens, grantDescription || undefined);
      if (result.success) {
        setIsGrantModalOpen(false);
        setGrantTokens('');
        setGrantDescription('');
        await handleViewWallet(selectedUser);
        notify.success('Cấp token thành công');
      }
    } catch (error: any) {
      notify.error(error.response?.data?.message || 'Cấp token thất bại');
    } finally {
      setIsGranting(false);
    }
  };

  const loadMoreTransactions = async () => {
    if (!selectedUser) return;
    setIsLoadingTransactions(true);
    try {
      const transResponse = await walletService.getUserTransactionHistory(
        selectedUser.id,
        transactionPage + 1,
        transactionSize
      );
      if (transResponse.data?.success && transResponse.data.data) {
        const pageResponse = transResponse.data.data as PageResponse<WalletTransaction>;
        setUserTransactions([...userTransactions, ...(pageResponse.data || [])]);
        setTransactionPage(transactionPage + 1);
      }
    } catch (error: any) {
      notify.error('Không thể tải thêm giao dịch');
    } finally {
      setIsLoadingTransactions(false);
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

  // Search state
  const [searchKeyword, setSearchKeyword] = useState('');

  // Filter teachers by username or email
  const filteredTeachers = useMemo(() => {
    if (!searchKeyword.trim()) {
      return teachers;
    }
    const keyword = searchKeyword.trim().toLowerCase();
    return teachers.filter(
      (teacher) =>
        teacher.username.toLowerCase().includes(keyword) ||
        teacher.email.toLowerCase().includes(keyword)
    );
  }, [teachers, searchKeyword]);

  const handleSearch = (keyword: string) => {
    setSearchKeyword(keyword);
  };

  const currentUsers = filteredTeachers;
  const isLoading = isLoadingTeachers;

  // If Teacher, show their own wallet
  if (isTeacher) {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Quản lý Ví</h1>
            <p className="mt-2 text-sm text-gray-600">
              Xem token AI và lịch sử giao dịch
            </p>
          </div>
          <Button
            variant="outline"
            onClick={loadMyWallet}
            disabled={isLoadingMyWallet}
            className="flex items-center gap-2"
          >
            <RefreshCcw className={`w-4 h-4 ${isLoadingMyWallet ? 'animate-spin' : ''}`} />
            Làm mới
          </Button>
        </div>

        {/* Wallet Info Cards - Chỉ hiển thị Token AI cho giáo viên */}
        {myWallet && (
          <div className="grid grid-cols-1 md:grid-cols-1 gap-6">
            <Card>
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 text-gray-600 mb-2">
                    <Zap className="w-5 h-5" />
                    <span className="text-sm font-medium">Token AI</span>
                  </div>
                  <p className="text-3xl font-bold text-gray-900">
                    {myWallet.aiTokens.toLocaleString('vi-VN')}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">token</p>
                </div>
              </div>
            </Card>
          </div>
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

        {/* Purchase Modal */}
        {isPurchaseModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <Card className="w-full max-w-md">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Mua token AI</h2>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600 mb-2">
                    Token hiện có: <span className="font-semibold">{myWallet?.aiTokens.toLocaleString('vi-VN')} token</span>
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
          </div>

          {isLoadingMyWallet && myTransactions.length === 0 ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
              <p className="mt-2 text-gray-600">Đang tải...</p>
            </div>
          ) : myTransactions.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              Chưa có giao dịch nào
            </div>
          ) : (
            <div className="space-y-2">
              {myTransactions.map((transaction) => (
                <div
                  key={transaction.transactionId}
                  className="bg-gray-50 p-3 rounded-lg text-sm"
                >
                  <div className="flex justify-between items-start mb-1">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getTransactionTypeColor(
                        transaction.transactionType
                      )}`}
                    >
                      {getTransactionTypeLabel(transaction.transactionType)}
                    </span>
                    <span className="text-xs text-gray-500">
                      {formatDate(transaction.createdAt)}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs mt-1">
                    {transaction.pointsChange !== 0 && (
                      <span
                        className={
                          transaction.pointsChange > 0
                            ? 'text-green-600 font-semibold'
                            : 'text-red-600 font-semibold'
                        }
                      >
                        {transaction.pointsChange > 0 ? '+' : ''}
                        {transaction.pointsChange.toLocaleString('vi-VN')} điểm
                      </span>
                    )}
                    {transaction.tokensChange !== 0 && (
                      <span
                        className={
                          transaction.tokensChange > 0
                            ? 'text-green-600 font-semibold'
                            : 'text-red-600 font-semibold'
                        }
                      >
                        {transaction.tokensChange > 0 ? '+' : ''}
                        {transaction.tokensChange} token
                      </span>
                    )}
                  </div>
                  {transaction.description && (
                    <p className="text-xs text-gray-600 mt-1">{transaction.description}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    );
  }

  // Admin view - manage wallets of others
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quản lý Ví</h1>
          <p className="text-gray-600 mt-2">Xem và quản lý token AI của giáo viên</p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => {
              fetchTeachers();
            }}
          >
            <RefreshCcw className="w-4 h-4 mr-2" />
            Làm mới
          </Button>
        </div>
      </div>

      {/* Search/Filter Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex items-center gap-4">
          <Search className="w-5 h-5 text-gray-500" />
          <div className="flex-1">
            <div className="relative">
              <Input
                type="text"
                placeholder="Tìm kiếm theo tên đăng nhập hoặc email..."
                value={searchKeyword}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-10"
              />
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Teachers Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tên đăng nhập
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {isLoading ? (
                <tr>
                  <td colSpan={3} className="px-6 py-8 text-center text-gray-500">
                    Đang tải...
                  </td>
                </tr>
              ) : currentUsers.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-6 py-8 text-center text-gray-500">
                    Chưa có giáo viên nào
                  </td>
                </tr>
              ) : (
                currentUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{user.username}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{user.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewWallet(user)}
                        className="inline-flex items-center gap-1"
                      >
                        <Eye className="w-4 h-4" />
                        Xem ví
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Wallet Detail Modal */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Chi tiết Ví - {selectedUser.username}</h2>
                <p className="text-sm text-gray-500 mt-1">{selectedUser.email}</p>
              </div>
              <button
                onClick={handleCloseDetail}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {isLoadingWallet ? (
                <div className="text-center py-8">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                  <p className="mt-2 text-gray-600">Đang tải thông tin ví...</p>
                </div>
              ) : userWallet ? (
                <>
                  <div className="bg-purple-50 p-6 rounded-lg border border-purple-200">
                    <div className="flex items-center gap-2 text-gray-600 mb-2">
                      <Zap className="w-5 h-5" />
                      <span className="text-sm font-medium">Token AI</span>
                    </div>
                    <p className="text-3xl font-bold text-gray-900">
                      {userWallet.aiTokens.toLocaleString('vi-VN')}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">token</p>
                  </div>

                  <Button
                    variant="primary"
                    onClick={() => setIsGrantModalOpen(true)}
                    className="w-full flex items-center justify-center gap-2"
                  >
                    <Gift className="w-4 h-4" />
                    Cấp token
                  </Button>

                  <div className="border-t border-gray-200 pt-4">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Lịch sử giao dịch</h3>
                    {isLoadingTransactions && userTransactions.length === 0 ? (
                      <div className="text-center py-4">
                        <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"></div>
                      </div>
                    ) : userTransactions.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">
                        Chưa có giao dịch nào
                      </div>
                    ) : (
                      <div className="space-y-3 max-h-96 overflow-y-auto">
                        {userTransactions.map((transaction) => (
                          <div
                            key={transaction.transactionId}
                            className="bg-gray-50 p-4 rounded-lg"
                          >
                            <div className="flex justify-between items-start mb-2">
                              <span
                                className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${getTransactionTypeColor(
                                  transaction.transactionType
                                )}`}
                              >
                                {getTransactionTypeLabel(transaction.transactionType)}
                              </span>
                              <span className="text-xs text-gray-500">
                                {formatDate(transaction.createdAt)}
                              </span>
                            </div>
                            <div className="flex justify-between text-sm mt-2">
                              {transaction.pointsChange !== 0 && (
                                <span
                                  className={
                                    transaction.pointsChange > 0
                                      ? 'text-green-600 font-semibold'
                                      : 'text-red-600 font-semibold'
                                  }
                                >
                                  {transaction.pointsChange > 0 ? '+' : ''}
                                  {transaction.pointsChange.toLocaleString('vi-VN')} điểm
                                </span>
                              )}
                              {transaction.tokensChange !== 0 && (
                                <span
                                  className={
                                    transaction.tokensChange > 0
                                      ? 'text-green-600 font-semibold'
                                      : 'text-red-600 font-semibold'
                                  }
                                >
                                  {transaction.tokensChange > 0 ? '+' : ''}
                                  {transaction.tokensChange} token
                                </span>
                              )}
                            </div>
                            {transaction.description && (
                              <p className="text-sm text-gray-600 mt-2">{transaction.description}</p>
                            )}
                          </div>
                        ))}
                        {transactionPage < transactionTotalPages - 1 && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={loadMoreTransactions}
                            loading={isLoadingTransactions}
                            className="w-full mt-2"
                          >
                            Xem thêm
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  Không có thông tin ví
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Grant Tokens Modal */}
      {isGrantModalOpen && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900">Cấp token cho {selectedUser.username}</h2>
              <button
                onClick={() => {
                  setIsGrantModalOpen(false);
                  setGrantTokens('');
                  setGrantDescription('');
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <Input
                type="number"
                label="Số token"
                placeholder="Nhập số token muốn cấp"
                value={grantTokens}
                onChange={(e) => setGrantTokens(e.target.value)}
                min={1}
              />
              <Input
                type="text"
                label="Mô tả (tùy chọn)"
                placeholder="Ví dụ: Tặng token khuyến khích"
                value={grantDescription}
                onChange={(e) => setGrantDescription(e.target.value)}
              />
              <div className="flex gap-3 justify-end">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsGrantModalOpen(false);
                    setGrantTokens('');
                    setGrantDescription('');
                  }}
                  disabled={isGranting}
                >
                  Hủy
                </Button>
                <Button variant="primary" onClick={handleGrantTokens} loading={isGranting}>
                  Xác nhận
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

