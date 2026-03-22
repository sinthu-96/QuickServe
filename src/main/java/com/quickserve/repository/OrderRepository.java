package com.quickserve.repository;

import com.quickserve.model.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByStatusInOrderByPriorityAscCreatedAtAsc(List<String> statuses);
}
