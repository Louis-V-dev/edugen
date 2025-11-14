import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle, ArrowLeft } from 'lucide-react';
import { Card } from '../../../components/common/Card';
import { Button } from '../../../components/common/Button';
import { useWallet } from '../../../hooks/useWallet';

export const PaymentSuccess = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const transactionRef = searchParams.get('transactionRef');
  const { fetchMyWallet, fetchTransactionHistory } = useWallet();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        await fetchMyWallet();
        await fetchTransactionHistory(0, 10);
      } catch (error) {
        console.error('Error loading wallet data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [fetchMyWallet, fetchTransactionHistory]);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="max-w-md w-full">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
            <CheckCircle className="h-10 w-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Thanh toán thành công!
          </h2>
          <p className="text-gray-600 mb-4">
            Token AI đã được nạp vào ví của bạn.
          </p>
          {transactionRef && (
            <p className="text-sm text-gray-500 mb-6">
              Mã giao dịch: <span className="font-mono">{transactionRef}</span>
            </p>
          )}
          <div className="flex gap-3 justify-center">
            <Button
              variant="outline"
              onClick={() => navigate('/client/wallet')}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Về trang ví
            </Button>
            <Button
              onClick={() => navigate('/client/dashboard')}
              className="flex items-center gap-2"
            >
              Về trang chủ
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

