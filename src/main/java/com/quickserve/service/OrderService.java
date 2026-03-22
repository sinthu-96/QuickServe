package com.quickserve.service;

import com.quickserve.model.Order;
import com.quickserve.repository.OrderRepository;
import org.springframework.stereotype.Service;
import java.util.Arrays;
import java.util.List;

@Service
public class OrderService {

    private final OrderRepository orderRepository;

    public OrderService(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    public Order placeOrder(Order order) {
        if(order.getStatus() == null) {
            order.setStatus("PENDING");
        }
        if(order.getPriority() == null) {
            order.setPriority("REGULAR");
        }
        return orderRepository.save(order);
    }

    public List<Order> getActiveQueue() {
        return orderRepository.findByStatusInOrderByPriorityAscCreatedAtAsc(Arrays.asList("PENDING", "PREPARING", "READY"));
    }

    public Order updateOrderStatus(Long id, String status) {
        Order order = orderRepository.findById(id).orElseThrow(() -> new RuntimeException("Order not found"));
        order.setStatus(status);
        return orderRepository.save(order);
    }
    
    public void deleteOrder(Long id) {
        orderRepository.deleteById(id);
    }
}
