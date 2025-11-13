import { useEffect, useState } from 'react';
import { RefreshCcw, Coins, Zap, Gift, Eye, X, ShoppingCart } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { Card } from '../../../components/common/Card';
import { Input } from '../../../components/common/Input';
import { useStudents, useTeachers } from '../../../hooks/useAccounts';
import { useWallet } from '../../../hooks/useWallet';
import { useAuthStore } from '../../../store/useAuthStore';
import { walletService } from '../../../services/walletService';
import type { UserWallet, WalletTransaction, PageResponse } from '../../../types/wallet';
import type { AccountResponse } from '../../../types/account';
import { notify } from '../../../components/common/Toast';

export const AdminWalletManagement = () => {
  const { students, fetchStudents, isLoading: isLoadingStudents } = useStudents();
  const { teachers, fetchTeachers, isLoading: isLoadingTeachers } = useTeachers();
  const { grantTokensForUser, purchaseTokens, fetchMyWallet, exchangePoints, fetchTransactionHistory } = useWallet();
  const userRole = useAuthStore((state) => state.user?.role);
  const isAdmin = userRole === 'ADMIN';
  const isTeacher = userRole === 'TEACHER';
  const isStudent = userRole === 'STUDENT';

  const [selectedTab, setSelectedTab] = useState<'students' | 'teachers'>('students');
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
  
  // State for my wallet (Teacher/Student)
  const [myWallet, setMyWallet] = useState<UserWallet | null>(null);
  const [myTransactions, setMyTransactions] = useState<WalletTransaction[]>([]);
  const [isLoadingMyWallet, setIsLoadingMyWallet] = useState(false);
  const [isPurchaseModalOpen, setIsPurchaseModalOpen] = useState(false);
  const [isExchangeModalOpen, setIsExchangeModalOpen] = useState(false);
  const [purchaseAmount, setPurchaseAmount] = useState('');
  const [purchaseDescription, setPurchaseDescription] = useState('');
  const [exchangeAmount, setExchangeAmount] = useState('');
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [isExchanging, setIsExchanging] = useState(false);

  // Load my wallet if Teacher or Student
  useEffect(() => {
    if (isTeacher || isStudent) {
      loadMyWallet();
    } else if (isAdmin) {
      fetchStudents();
      fetchTeachers();
    }
  }, [isAdmin, isTeacher, isStudent, fetchStudents, fetchTeachers]);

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

    setIsPurchasing(true);
    try {
      const response = await purchaseTokens(tokens, purchaseDescription || undefined);
      if (response.success) {
        setIsPurchaseModalOpen(false);
        setPurchaseAmount('');
        setPurchaseDescription('');
        await loadMyWallet();
        notify.success('Mua token thành công');
      }
    } catch (error: any) {
      notify.error(error.response?.data?.message || 'Mua token thất bại');
    } finally {
      setIsPurchasing(false);
    }
  };

  const handleExchange = async () => {
    const points = parseFloat(exchangeAmount);
    if (isNaN(points) || points <= 0) {
      notify.error('Vui lòng nhập số điểm hợp lệ');
      return;
    }

    if (!myWallet || myWallet.points < points) {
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
        await loadMyWallet();
        notify.success('Đổi điểm thành công');
      }
    } catch (error: any) {
      notify.error(error.response?.data?.message || 'Đổi điểm thất bại');
    } finally {
      setIsExchanging(false);
    }
  };

  const handleViewWallet = async (user: AccountResponse) => {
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

  const currentUsers = selectedTab === 'students' ? students : teachers;
  const isLoading = selectedTab === 'students' ? isLoadingStudents : isLoadingTeachers;

  // If Teacher or Student, show their own wallet
  if (isTeacher || isStudent) {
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
            onClick={loadMyWallet}
            disabled={isLoadingMyWallet}
            className="flex items-center gap-2"
          >
            <RefreshCcw className={`w-4 h-4 ${isLoadingMyWallet ? 'animate-spin' : ''}`} />
            Làm mới
          </Button>
        </div>

        {/* Wallet Info Cards */}
        {myWallet && (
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
                      {myWallet.points.toLocaleString('vi-VN')}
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
                  Mua token AI để sử dụng các tính năng AI
                </p>
              </div>
              <Button
                variant="primary"
                onClick={() => setIsPurchaseModalOpen(true)}
                className="flex items-center gap-2"
              >
                <ShoppingCart className="w-4 h-4" />
                Mua token
              </Button>
            </div>
          </Card>
        )}

        {/* Exchange Points Button - Only for Students */}
        {isStudent && myWallet && myWallet.points >= 10 && (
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
                    Nhập số lượng token bạn muốn mua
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
                <Input
                  type="text"
                  label="Mô tả (tùy chọn)"
                  placeholder="Ví dụ: Mua token để tạo giáo án"
                  value={purchaseDescription}
                  onChange={(e) => setPurchaseDescription(e.target.value)}
                />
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
                    disabled={!purchaseAmount || parseInt(purchaseAmount) < 1}
                  >
                    Xác nhận
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Exchange Modal */}
        {isExchangeModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <Card className="w-full max-w-md">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Đổi điểm lấy token AI</h2>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600 mb-2">
                    Điểm hiện có: <span className="font-semibold">{myWallet?.points.toLocaleString('vi-VN')} điểm</span>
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
          <p className="mt-2 text-sm text-gray-600">
            Xem và quản lý điểm tích lũy, token AI của học sinh và giáo viên
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => {
            fetchStudents();
            fetchTeachers();
          }}
          className="flex items-center gap-2"
        >
          <RefreshCcw className="w-4 h-4" />
          Làm mới
        </Button>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => {
              setSelectedTab('students');
              setSelectedUser(null);
            }}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              selectedTab === 'students'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Học sinh ({students.length})
          </button>
          <button
            onClick={() => {
              setSelectedTab('teachers');
              setSelectedUser(null);
            }}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              selectedTab === 'teachers'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Giáo viên ({teachers.length})
          </button>
        </nav>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* User List */}
        <div className="lg:col-span-2">
          <Card>
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Danh sách {selectedTab === 'students' ? 'học sinh' : 'giáo viên'}
            </h2>
            {isLoading ? (
              <div className="text-center py-8">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                <p className="mt-2 text-gray-600">Đang tải...</p>
              </div>
            ) : currentUsers.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                Chưa có {selectedTab === 'students' ? 'học sinh' : 'giáo viên'} nào
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Tên đăng nhập</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Email</th>
                      <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentUsers.map((user) => (
                      <tr
                        key={user.id}
                        className={`border-b border-gray-100 hover:bg-gray-50 ${
                          selectedUser?.id === user.id ? 'bg-blue-50' : ''
                        }`}
                      >
                        <td className="py-3 px-4 text-sm text-gray-900">{user.username}</td>
                        <td className="py-3 px-4 text-sm text-gray-600">{user.email}</td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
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
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>

        {/* Wallet Detail */}
        {selectedUser && (
          <div className="lg:col-span-1">
            <Card>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-900">Chi tiết Ví</h2>
                <button
                  onClick={handleCloseDetail}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4 mb-4">
                <div>
                  <p className="text-sm text-gray-600">Người dùng</p>
                  <p className="text-lg font-semibold text-gray-900">{selectedUser.username}</p>
                  <p className="text-sm text-gray-500">{selectedUser.email}</p>
                </div>

                {isLoadingWallet ? (
                  <div className="text-center py-4">
                    <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"></div>
                  </div>
                ) : userWallet ? (
                  <>
                    {/* Chỉ hiển thị điểm tích lũy cho học sinh */}
                    {selectedUser.roleName === 'STUDENT' && (
                      <div className="bg-green-50 p-4 rounded-lg">
                        <div className="flex items-center gap-2 text-gray-600 mb-2">
                          <Coins className="w-5 h-5" />
                          <span className="text-sm font-medium">Điểm tích lũy</span>
                        </div>
                        <p className="text-2xl font-bold text-gray-900">
                          {userWallet.points.toLocaleString('vi-VN')}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">điểm</p>
                      </div>
                    )}

                    <div className="bg-purple-50 p-4 rounded-lg">
                      <div className="flex items-center gap-2 text-gray-600 mb-2">
                        <Zap className="w-5 h-5" />
                        <span className="text-sm font-medium">Token AI</span>
                      </div>
                      <p className="text-2xl font-bold text-gray-900">
                        {userWallet.aiTokens.toLocaleString('vi-VN')}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">token</p>
                    </div>

                    <Button
                      variant="primary"
                      onClick={() => setIsGrantModalOpen(true)}
                      className="w-full flex items-center justify-center gap-2"
                    >
                      <Gift className="w-4 h-4" />
                      Cấp token
                    </Button>
                  </>
                ) : (
                  <div className="text-center py-4 text-gray-500">
                    Không có thông tin ví
                  </div>
                )}
              </div>

              {/* Transaction History */}
              <div className="border-t border-gray-200 pt-4">
                <h3 className="text-sm font-semibold text-gray-900 mb-3">Lịch sử giao dịch</h3>
                {isLoadingTransactions && userTransactions.length === 0 ? (
                  <div className="text-center py-4">
                    <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"></div>
                  </div>
                ) : userTransactions.length === 0 ? (
                  <div className="text-center py-4 text-gray-500 text-sm">
                    Chưa có giao dịch
                  </div>
                ) : (
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {userTransactions.map((transaction) => (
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
            </Card>
          </div>
        )}
      </div>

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

