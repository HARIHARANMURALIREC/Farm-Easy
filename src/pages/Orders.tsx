import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  CircularProgress,
  Button,
  TextField,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Card,
  CardContent,
  CardActions,
  Chip,
} from '@mui/material';
import { RootState } from '../store';
import { fetchOrders, createOrder, updateOrderStatus, assignLogistics } from '../store/slices/orderSlice';
import { fetchProducts } from '../store/slices/productSlice';

const orderStatuses = ['pending', 'confirmed', 'in_transit', 'delivered', 'cancelled'];

const Orders: React.FC = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);
  const { orders, loading: ordersLoading } = useSelector((state: RootState) => state.orders);
  const { products, loading: productsLoading } = useSelector((state: RootState) => state.products);
  const [openOrderDialog, setOpenOrderDialog] = useState(false);
  const [openStatusDialog, setOpenStatusDialog] = useState(false);
  const [openLogisticsDialog, setOpenLogisticsDialog] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);

  const [orderData, setOrderData] = useState({
    productId: '',
    quantity: '',
    deliveryAddress: '',
  });

  const [statusData, setStatusData] = useState({
    status: '',
  });

  const [logisticsData, setLogisticsData] = useState({
    logisticsId: '',
  });

  useEffect(() => {
    dispatch(fetchOrders());
    if (user?.role === 'consumer') {
      dispatch(fetchProducts());
    }
  }, [dispatch, user?.role]);

  const handleOrderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setOrderData({
      ...orderData,
      [e.target.name]: e.target.value,
    });
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setStatusData({
      ...statusData,
      [e.target.name]: e.target.value,
    });
  };

  const handleLogisticsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLogisticsData({
      ...logisticsData,
      [e.target.name]: e.target.value,
    });
  };

  const handleOpenOrderDialog = (product?: any) => {
    if (product) {
      setSelectedProduct(product);
      setOrderData({
        productId: product.id.toString(),
        quantity: '',
        deliveryAddress: user?.address || '',
      });
    }
    setOpenOrderDialog(true);
  };

  const handleOpenStatusDialog = (order: any) => {
    setSelectedOrder(order);
    setStatusData({
      status: order.status,
    });
    setOpenStatusDialog(true);
  };

  const handleOpenLogisticsDialog = (order: any) => {
    setSelectedOrder(order);
    setLogisticsData({
      logisticsId: order.logisticsId?.toString() || '',
    });
    setOpenLogisticsDialog(true);
  };

  const handleCloseDialogs = () => {
    setOpenOrderDialog(false);
    setOpenStatusDialog(false);
    setOpenLogisticsDialog(false);
    setSelectedOrder(null);
    setSelectedProduct(null);
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await dispatch(createOrder({
        ...orderData,
        productId: Number(orderData.productId),
        quantity: Number(orderData.quantity),
      })).unwrap();
      handleCloseDialogs();
    } catch (err) {
      // Error is handled by the order slice
    }
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await dispatch(updateOrderStatus({
        id: selectedOrder.id,
        status: statusData.status,
      })).unwrap();
      handleCloseDialogs();
    } catch (err) {
      // Error is handled by the order slice
    }
  };

  const handleAssignLogistics = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await dispatch(assignLogistics({
        id: selectedOrder.id,
        logisticsId: Number(logisticsData.logisticsId),
      })).unwrap();
      handleCloseDialogs();
    } catch (err) {
      // Error is handled by the order slice
    }
  };

  const getStatusColor = (status: string) => {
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

  const renderOrderCard = (order: any) => (
    <Card key={order.id} sx={{ mb: 2 }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">
            Order #{order.id}
          </Typography>
          <Chip
            label={order.status.replace('_', ' ').toUpperCase()}
            color={getStatusColor(order.status) as any}
          />
        </Box>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          Product: {order.product?.quantity} kg of {order.product?.quality} Tomatoes
        </Typography>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          Quantity: {order.quantity} kg
        </Typography>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          Total: ₹{order.totalPrice}
        </Typography>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          Delivery Address: {order.deliveryAddress}
        </Typography>
        {order.expectedDeliveryDate && (
          <Typography variant="body2" color="text.secondary">
            Expected Delivery: {new Date(order.expectedDeliveryDate).toLocaleDateString()}
          </Typography>
        )}
      </CardContent>
      <CardActions>
        {user?.role === 'farmer' && order.product?.farmerId === user.id && (
          <>
            <Button
              size="small"
              onClick={() => handleOpenStatusDialog(order)}
            >
              Update Status
            </Button>
            {order.status === 'confirmed' && (
              <Button
                size="small"
                onClick={() => handleOpenLogisticsDialog(order)}
              >
                Assign Logistics
              </Button>
            )}
          </>
        )}
        {user?.role === 'logistics' && order.logisticsId === user.id && (
          <Button
            size="small"
            onClick={() => handleOpenStatusDialog(order)}
          >
            Update Status
          </Button>
        )}
      </CardActions>
    </Card>
  );

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Typography variant="h4" gutterBottom>
            Orders
          </Typography>
        </Grid>

        {user?.role === 'consumer' && (
          <Grid item xs={12}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>
                Available Products
              </Typography>
              {productsLoading ? (
                <CircularProgress />
              ) : (
                <Grid container spacing={2}>
                  {products.map((product) => (
                    <Grid item xs={12} sm={6} md={4} key={product.id}>
                      <Card>
                        <CardContent>
                          <Typography variant="h6" gutterBottom>
                            {product.quantity} kg of {product.quality} Tomatoes
                          </Typography>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            Price: ₹{product.pricePerKg}/kg
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Location: {product.state}, {product.district}
                          </Typography>
                        </CardContent>
                        <CardActions>
                          <Button
                            size="small"
                            onClick={() => handleOpenOrderDialog(product)}
                          >
                            Place Order
                          </Button>
                        </CardActions>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              )}
            </Paper>
          </Grid>
        )}

        <Grid item xs={12}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              {user?.role === 'farmer' ? 'Received Orders' :
               user?.role === 'logistics' ? 'Assigned Deliveries' :
               'My Orders'}
            </Typography>
            {ordersLoading ? (
              <CircularProgress />
            ) : (
              <Box>
                {orders.length === 0 ? (
                  <Typography>No orders found.</Typography>
                ) : (
                  orders.map(renderOrderCard)
                )}
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Create Order Dialog */}
      <Dialog open={openOrderDialog} onClose={handleCloseDialogs} maxWidth="sm" fullWidth>
        <DialogTitle>Place New Order</DialogTitle>
        <DialogContent>
          <Box component="form" onSubmit={handleCreateOrder} sx={{ mt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  required
                  fullWidth
                  label="Quantity (kg)"
                  name="quantity"
                  type="number"
                  value={orderData.quantity}
                  onChange={handleOrderChange}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  required
                  fullWidth
                  label="Delivery Address"
                  name="deliveryAddress"
                  multiline
                  rows={3}
                  value={orderData.deliveryAddress}
                  onChange={handleOrderChange}
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialogs}>Cancel</Button>
          <Button onClick={handleCreateOrder} variant="contained">
            Place Order
          </Button>
        </DialogActions>
      </Dialog>

      {/* Update Status Dialog */}
      <Dialog open={openStatusDialog} onClose={handleCloseDialogs} maxWidth="sm" fullWidth>
        <DialogTitle>Update Order Status</DialogTitle>
        <DialogContent>
          <Box component="form" onSubmit={handleUpdateStatus} sx={{ mt: 2 }}>
            <TextField
              required
              fullWidth
              select
              label="Status"
              name="status"
              value={statusData.status}
              onChange={handleStatusChange}
            >
              {orderStatuses.map((status) => (
                <MenuItem key={status} value={status}>
                  {status.replace('_', ' ').toUpperCase()}
                </MenuItem>
              ))}
            </TextField>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialogs}>Cancel</Button>
          <Button onClick={handleUpdateStatus} variant="contained">
            Update
          </Button>
        </DialogActions>
      </Dialog>

      {/* Assign Logistics Dialog */}
      <Dialog open={openLogisticsDialog} onClose={handleCloseDialogs} maxWidth="sm" fullWidth>
        <DialogTitle>Assign Logistics Provider</DialogTitle>
        <DialogContent>
          <Box component="form" onSubmit={handleAssignLogistics} sx={{ mt: 2 }}>
            <TextField
              required
              fullWidth
              label="Logistics Provider ID"
              name="logisticsId"
              type="number"
              value={logisticsData.logisticsId}
              onChange={handleLogisticsChange}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialogs}>Cancel</Button>
          <Button onClick={handleAssignLogistics} variant="contained">
            Assign
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Orders; 