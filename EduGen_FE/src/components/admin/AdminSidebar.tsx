import React from 'react';
import {
  styled,
  useTheme,
  type Theme,
  type CSSObject,
} from '@mui/material/styles';
import MuiDrawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import DashboardIcon from '@mui/icons-material/Dashboard';
import AssignmentIcon from '@mui/icons-material/Assignment';
import QuestionAnswerIcon from '@mui/icons-material/QuestionAnswer';
import QuizIcon from '@mui/icons-material/Quiz';
import SchoolIcon from '@mui/icons-material/School';
import DescriptionIcon from '@mui/icons-material/Description';
import ClassIcon from '@mui/icons-material/Class';
import GridOnIcon from '@mui/icons-material/GridOn';
import ViewModuleIcon from '@mui/icons-material/ViewModule';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import GroupIcon from '@mui/icons-material/Group';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import TopicIcon from '@mui/icons-material/Topic';
import PersonIcon from '@mui/icons-material/Person';
import PeopleIcon from '@mui/icons-material/People';
import { Link } from 'react-router-dom';

const drawerWidth = 240;

// ---------- Drawer open/close mixins ----------
const openedMixin = (theme: Theme): CSSObject => ({
  width: drawerWidth,
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.enteringScreen,
  }),
  overflowX: 'hidden',
});

const closedMixin = (theme: Theme): CSSObject => ({
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  overflowX: 'hidden',
  width: `calc(${theme.spacing(7)} + 1px)`,
  [theme.breakpoints.up('sm')]: {
    width: `calc(${theme.spacing(8)} + 1px)`,
  },
});

// ---------- Drawer Header ----------
const DrawerHeader = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-end',
  padding: theme.spacing(0, 1),
  ...theme.mixins.toolbar,
}));

// ---------- Props ----------
interface AdminSidebarProps {
  open: boolean;
  handleDrawerClose: () => void;
}

// ---------- Styled Drawer ----------
const Drawer = styled(MuiDrawer, {
  shouldForwardProp: (prop) => prop !== 'open',
})<{ open: boolean }>(({ theme, open }) => ({
  width: drawerWidth,
  flexShrink: 0,
  whiteSpace: 'nowrap',
  boxSizing: 'border-box',
  ...(open && {
    ...openedMixin(theme),
    '& .MuiDrawer-paper': openedMixin(theme),
  }),
  ...(!open && {
    ...closedMixin(theme),
    '& .MuiDrawer-paper': closedMixin(theme),
  }),
}));

// ---------- Component ----------
export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  open,
  handleDrawerClose,
}) => {
  const theme = useTheme();

  const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/admin' },
    { text: 'Quản lý khối lớp', icon: <ClassIcon />, path: '/admin/grades' },
    { text: 'Quản lý chủ đề', icon: <TopicIcon />, path: '/admin/topics' },
    { text: 'Quản lý lớp học', icon: <GroupIcon />, path: '/admin/classrooms' },
    { text: 'Quản lý khung chương trình', icon: <MenuBookIcon />, path: '/admin/curriculum' },
    { text: 'Quản lý mức độ', icon: <SchoolIcon />, path: '/admin/levels' },
    { text: 'Quản lý loại câu hỏi', icon: <QuizIcon />, path: '/admin/question-types' },
    { text: 'Quản lý bài học', icon: <AssignmentIcon />, path: '/admin/lessons' },
    { text: 'Quản lý ma trận', icon: <GridOnIcon />, path: '/admin/matrices' },
    { text: 'Chi tiết ma trận', icon: <ViewModuleIcon />, path: '/admin/matrix-details' },
    { text: 'Quản lý Giáo án', icon: <DescriptionIcon />, path: '/admin/lesson-plans' },
    { text: 'Ngân hàng Câu hỏi', icon: <QuestionAnswerIcon />, path: '/admin/questions' },
    { text: 'Quản lý Wallet', icon: <AccountBalanceWalletIcon />, path: '/admin/wallet' },
    { text: 'Quản lý tài khoản giáo viên', icon: <PersonIcon />, path: '/admin/accounts/teachers' },
    { text: 'Quản lý tài khoản học sinh', icon: <PeopleIcon />, path: '/admin/accounts/students' },
  ];

  // Tách menu items thành các nhóm để thêm divider
  const contentMenuItems = menuItems.slice(0, 10); // Dashboard đến Ngân hàng Câu hỏi
  const accountMenuItems = menuItems.slice(10); // Quản lý Wallet và Quản lý tài khoản

  return (
    <Drawer variant="permanent" open={open}>
      <DrawerHeader>
        <IconButton onClick={handleDrawerClose} sx={{ color: 'grey.800' }}>
          {theme.direction === 'rtl' ? <ChevronRightIcon /> : <ChevronLeftIcon />}
        </IconButton>
      </DrawerHeader>
      <Divider />
      <List>
        {contentMenuItems.map((item) => (
          <ListItem key={item.text} disablePadding sx={{ display: 'block' }}>
            <ListItemButton
              component={Link}
              to={item.path}
              sx={{
                minHeight: 48,
                justifyContent: open ? 'initial' : 'center',
                px: 2.5,
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 0,
                  mr: open ? 3 : 'auto',
                  justifyContent: 'center',
                  color: 'primary.main',
                }}
              >
                {item.icon}
              </ListItemIcon>
              <ListItemText
                primary={item.text}
                sx={{ opacity: open ? 1 : 0, color: 'text.primary' }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
      <Divider />
      <List>
        {accountMenuItems.map((item) => (
          <ListItem key={item.text} disablePadding sx={{ display: 'block' }}>
            <ListItemButton
              component={Link}
              to={item.path}
              sx={{
                minHeight: 48,
                justifyContent: open ? 'initial' : 'center',
                px: 2.5,
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 0,
                  mr: open ? 3 : 'auto',
                  justifyContent: 'center',
                  color: 'primary.main',
                }}
              >
                {item.icon}
              </ListItemIcon>
              <ListItemText
                primary={item.text}
                sx={{ opacity: open ? 1 : 0, color: 'text.primary' }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Drawer>
  );
};
