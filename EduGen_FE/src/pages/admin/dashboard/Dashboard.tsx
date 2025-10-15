import React from 'react';
import { Box, Typography } from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import ClassIcon from '@mui/icons-material/Class';
import QuizIcon from '@mui/icons-material/Quiz';
import AssignmentIcon from '@mui/icons-material/Assignment';
import QuestionAnswerIcon from '@mui/icons-material/QuestionAnswer';
import SchoolIcon from '@mui/icons-material/School';

const CARD_CLASSES = "bg-white shadow-md rounded-lg p-4 flex flex-col items-center justify-center h-40 transform transition-transform duration-200 hover:scale-105 cursor-pointer";

const Dashboard: React.FC = () => {
  return (
    <Box sx={{ flexGrow: 1, p: 3 }}>
      <Typography variant="h4" gutterBottom component="h1" sx={{ mb: 4, color: 'primary.main' }}>
        Tổng quan Quản trị
      </Typography>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {/* Số học sinh tham gia hệ thống */}
          <div className="col-span-1">
            <div className={CARD_CLASSES}>
              <div className="flex flex-col items-center">
                <PeopleIcon style={{ fontSize: 50, color: '#1a237e' }} />
                <Typography variant="h6" mt={1} fontWeight="bold">Số học sinh</Typography>
                <Typography variant="body1" color="text.secondary">1500 học sinh</Typography>
              </div>
            </div>
          </div>

          {/* Số lớp */}
          <div className="col-span-1">
            <div className={CARD_CLASSES}>
              <div className="flex flex-col items-center">
                <ClassIcon style={{ fontSize: 50, color: '#0d47a1' }} />
                <Typography variant="h6" mt={1} fontWeight="bold">Số lớp</Typography>
                <Typography variant="body1" color="text.secondary">50 lớp</Typography>
              </div>
            </div>
          </div>

          {/* Số bài kiểm tra */}
          <div className="col-span-1">
            <div className={CARD_CLASSES}>
              <div className="flex flex-col items-center">
                <QuizIcon style={{ fontSize: 50, color: '#c62828' }} />
                <Typography variant="h6" mt={1} fontWeight="bold">Số bài kiểm tra</Typography>
                <Typography variant="body1" color="text.secondary">200 bài kiểm tra</Typography>
              </div>
            </div>
          </div>

          {/* Số giáo án */}
          <div className="col-span-1">
            <div className={CARD_CLASSES}>
              <div className="flex flex-col items-center">
                <AssignmentIcon style={{ fontSize: 50, color: '#1976d2' }} />
                <Typography variant="h6" mt={1} fontWeight="bold">Số giáo án</Typography>
                <Typography variant="body1" color="text.secondary">120 giáo án</Typography>
              </div>
            </div>
          </div>

        {/* Số câu hỏi trong ngân hàng */}
        <div className="col-span-1">
          <div className={CARD_CLASSES}>
            <div className="flex flex-col items-center">
              <QuestionAnswerIcon style={{ fontSize: 50, color: '#ed6c02' }} />
              <Typography variant="h6" mt={1} fontWeight="bold">Số câu hỏi</Typography>
              <Typography variant="body1" color="text.secondary">500 câu hỏi</Typography>
            </div>
          </div>
        </div>

        {/* Số lượt thi thử */}
        <div className="col-span-1">
          <div className={CARD_CLASSES}>
            <div className="flex flex-col items-center">
              <SchoolIcon style={{ fontSize: 50, color: '#2e7d32' }} />
              <Typography variant="h6" mt={1} fontWeight="bold">Số lượt thi thử</Typography>
              <Typography variant="body1" color="text.secondary">1500 lượt</Typography>
            </div>
          </div>
        </div>
      </div>
    </Box>
  );
};

export default Dashboard;
