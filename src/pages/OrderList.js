import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Container,
  Paper,
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress
} from '@mui/material';
import { fetchOrders, updateOrderStatus, assignLogistics } from '../store/slices/orderSlice';
import { fetchLogisticsProviders } from '../store/slices/userSlice';

const OrderList = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { orders, loading, error } = useSelector((state) => state.orders);
  const { user } = useSelector((state) => state.auth);
  const { logisticsProviders } = useSelector((state) => state.users);

  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [logisticsDialogOpen, setLogisticsDialogOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [selectedLogistics, setSelectedLogistics] = useState('');

  useEffect(() => {
    dispatch(fetchOrders());
    if (user?.role === 'farmer') {
      dispatch(fetchLogisticsProviders());
    }
  }, [dispatch, user]);

  const handleStatusUpdate = async () => {
    try {
      await dispatch(updateOrderStatus({
        id: selectedOrder.id,
        status: newStatus
      })).unwrap();
      setStatusDialogOpen(false);
    } catch (error) {
      // Error is handled by the Redux state
    }
  };

  const handleLogisticsAssign = async () => {
    try {
      await dispatch(assignLogistics({
        id: selectedOrder.id,
        logisticsId: selectedLogistics
      })).unwrap();
      setLogisticsDialogOpen(false);
    } catch (error) {
      // Error is handled by the Redux state
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'warning';
      case 'confirmed':
        return 'info';
      case 'in_transit':
        return 'primary';
      case 'delivered':
        return 'success';
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Orders
      </Typography>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Order ID</TableCell>
              <TableCell>Product</TableCell>
              <TableCell>Quantity</TableCell>
              <TableCell>Total Amount</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Delivery Address</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {orders.map((order) => (
              <TableRow key={order.id}>
                <TableCell>#{order.id}</TableCell>
                <TableCell>{order.Product?.name}</TableCell>
                <TableCell>{order.quantity} {order.Product?.unit}</TableCell>
                <TableCell>₹{order.totalAmount}</TableCell>
                <TableCell>
                  <Chip
                    label={order.status.replace('_', ' ')}
                    color={getStatusColor(order.status)}
                    size="small"
                  />
                </TableCell>
                <TableCell>{order.deliveryAddress}</TableCell>
                <TableCell>
                  {user?.role === 'farmer' && order.status === 'pending' && (
                    <>
                      <Button
                        size="small"
                        onClick={() => {
                          setSelectedOrder(order);
                          setNewStatus('confirmed');
                          setStatusDialogOpen(true);
                        }}
                        sx={{ mr: 1 }}
                      >
                        Confirm
                      </Button>
                      <Button
                        size="small"
                        onClick={() => {
                          setSelectedOrder(order);
                          setLogisticsDialogOpen(true);
                        }}
                      >
                        Assign Logistics
                      </Button>
                    </>
                  )}
                  {user?.role === 'logistics' && order.status === 'confirmed' && (
                    <Button
                      size="small"
                      onClick={() => {
                        setSelectedOrder(order);
                        setNewStatus('in_transit');
                        setStatusDialogOpen(true);
                      }}
                    >
                      Start Delivery
                    </Button>
                  )}
                  {user?.role === 'logistics' && order.status === 'in_transit' && (
                    <Button
                      size="small"
                      onClick={() => {
                        setSelectedOrder(order);
                        setNewStatus('delivered');
                        setStatusDialogOpen(true);
                      }}
                    >
                      Mark Delivered
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Status Update Dialog */}
      <Dialog open={statusDialogOpen} onClose={() => setStatusDialogOpen(false)}>
        <DialogTitle>Update Order Status</DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>New Status</InputLabel>
            <Select
              value={newStatus}
              label="New Status"
              onChange={(e) => setNewStatus(e.target.value)}
            >
              <MenuItem value="confirmed">Confirmed</MenuItem>
              <MenuItem value="in_transit">In Transit</MenuItem>
              <MenuItem value="delivered">Delivered</MenuItem>
              <MenuItem value="cancelled">Cancelled</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStatusDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleStatusUpdate} variant="contained">
            Update
          </Button>
        </DialogActions>
      </Dialog>

      {/* Assign Logistics Dialog */}
      <Dialog open={logisticsDialogOpen} onClose={() => setLogisticsDialogOpen(false)}>
        <DialogTitle>Assign Logistics Provider</DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>Logistics Provider</InputLabel>
            <Select
              value={selectedLogistics}
              label="Logistics Provider"
              onChange={(e) => setSelectedLogistics(e.target.value)}
            >
              {logisticsProviders.map((provider) => (
                <MenuItem key={provider.id} value={provider.id}>
                  {provider.fullName} - {provider.district}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setLogisticsDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleLogisticsAssign}
            variant="contained"
            disabled={!selectedLogistics}
          >
            Assign
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default OrderList; 