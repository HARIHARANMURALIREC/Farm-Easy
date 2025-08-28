import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  CircularProgress,
} from '@mui/material';
import { RootState } from '../store';
import { fetchProducts } from '../store/slices/productSlice';
import { fetchOrders } from '../store/slices/orderSlice';

const Dashboard: React.FC = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);
  const { products, loading: productsLoading } = useSelector((state: RootState) => state.products);
  const { orders, loading: ordersLoading } = useSelector((state: RootState) => state.orders);

  useEffect(() => {
    dispatch(fetchProducts());
    dispatch(fetchOrders());
  }, [dispatch]);

  const renderFarmerDashboard = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>
            My Products
          </Typography>
          {productsLoading ? (
            <CircularProgress />
          ) : (
            <Box>
              {products.length === 0 ? (
                <Typography>No products listed yet.</Typography>
              ) : (
                products.map((product) => (
                  <Paper key={product.id} sx={{ p: 2, mb: 2 }}>
                    <Typography variant="subtitle1">
                      {product.quantity} kg of Grade {product.quality} Tomatoes
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Price: ₹{product.pricePerKg}/kg
                    </Typography>
                  </Paper>
                ))
              )}
            </Box>
          )}
        </Paper>
      </Grid>
      <Grid item xs={12}>
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>
            Recent Orders
          </Typography>
          {ordersLoading ? (
            <CircularProgress />
          ) : (
            <Box>
              {orders.length === 0 ? (
                <Typography>No orders yet.</Typography>
              ) : (
                orders.map((order) => (
                  <Paper key={order.id} sx={{ p: 2, mb: 2 }}>
                    <Typography variant="subtitle1">
                      Order #{order.id} - {order.status}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Quantity: {order.quantity} kg
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total: ₹{order.totalPrice}
                    </Typography>
                  </Paper>
                ))
              )}
            </Box>
          )}
        </Paper>
      </Grid>
    </Grid>
  );

  const renderConsumerDashboard = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>
            Available Products
          </Typography>
          {productsLoading ? (
            <CircularProgress />
          ) : (
            <Box>
              {products.length === 0 ? (
                <Typography>No products available.</Typography>
              ) : (
                products.map((product) => (
                  <Paper key={product.id} sx={{ p: 2, mb: 2 }}>
                    <Typography variant="subtitle1">
                      {product.quantity} kg of Grade {product.quality} Tomatoes
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Price: ₹{product.pricePerKg}/kg
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Location: {product.state}, {product.district}
                    </Typography>
                  </Paper>
                ))
              )}
            </Box>
          )}
        </Paper>
      </Grid>
      <Grid item xs={12}>
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>
            My Orders
          </Typography>
          {ordersLoading ? (
            <CircularProgress />
          ) : (
            <Box>
              {orders.length === 0 ? (
                <Typography>No orders yet.</Typography>
              ) : (
                orders.map((order) => (
                  <Paper key={order.id} sx={{ p: 2, mb: 2 }}>
                    <Typography variant="subtitle1">
                      Order #{order.id} - {order.status}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Quantity: {order.quantity} kg
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total: ₹{order.totalPrice}
                    </Typography>
                  </Paper>
                ))
              )}
            </Box>
          )}
        </Paper>
      </Grid>
    </Grid>
  );

  const renderLogisticsDashboard = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>
            Assigned Deliveries
          </Typography>
          {ordersLoading ? (
            <CircularProgress />
          ) : (
            <Box>
              {orders.length === 0 ? (
                <Typography>No deliveries assigned yet.</Typography>
              ) : (
                orders.map((order) => (
                  <Paper key={order.id} sx={{ p: 2, mb: 2 }}>
                    <Typography variant="subtitle1">
                      Order #{order.id} - {order.status}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      From: {order.product?.farmer?.state}, {order.product?.farmer?.district}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      To: {order.deliveryAddress}
                    </Typography>
                  </Paper>
                ))
              )}
            </Box>
          )}
        </Paper>
      </Grid>
    </Grid>
  );

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        Welcome, {user?.fullName}!
      </Typography>
      {user?.role === 'farmer' && renderFarmerDashboard()}
      {user?.role === 'consumer' && renderConsumerDashboard()}
      {user?.role === 'logistics' && renderLogisticsDashboard()}
    </Container>
  );
};

export default Dashboard; 