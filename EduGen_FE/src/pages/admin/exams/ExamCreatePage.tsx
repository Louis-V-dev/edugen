import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ExamFormModal } from '../../../components/feature/exam/ExamFormModal';

export const ExamCreatePage: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleClose = () => {
    navigate('/admin/exams');
  };

  const handleCreated = () => {
    navigate('/admin/exams', { replace: true });
  };

  return (
    <ExamFormModal
      open
      onClose={handleClose}
      onCreated={handleCreated}
      renderAsPage
    />
  );
};

export default ExamCreatePage;
