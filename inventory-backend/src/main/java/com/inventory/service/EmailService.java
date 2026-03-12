package com.inventory.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    public void sendLowStockAlert(String toEmail, String productName, int currentStock, String category) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject("⚠️ Low Stock Alert: " + productName);
            message.setText(
                    "Low Stock Alert!\n\n" +
                            "Product: " + productName + "\n" +
                            "Category: " + category + "\n" +
                            "Current Stock: " + currentStock + "\n" +
                            "Alert Threshold: 20 items\n\n" +
                            "Please restock this item as soon as possible.\n\n" +
                            "Best regards,\n" +
                            "Inventory Management System");

            mailSender.send(message);
            System.out.println("Low stock alert email sent to: " + toEmail);
        } catch (Exception e) {
            System.err.println("Failed to send email: " + e.getMessage());
        }
    }

    public void sendManagerApprovalRequest(String adminEmail, String managerName, String managerEmail,
            String category) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(adminEmail);
            message.setSubject("🔔 New Manager Registration - Approval Required");
            message.setText(
                    "New Manager Registration Request\n\n" +
                            "Manager Name: " + managerName + "\n" +
                            "Email: " + managerEmail + "\n" +
                            "Assigned Category: " + category + "\n\n" +
                            "Please log in to the admin dashboard to approve or reject this request.\n\n" +
                            "Best regards,\n" +
                            "Inventory Management System");

            mailSender.send(message);
            System.out.println("Manager approval request email sent to: " + adminEmail);
        } catch (Exception e) {
            System.err.println("Failed to send email: " + e.getMessage());
        }
    }

    public void sendManagerApprovalNotification(String managerEmail, String managerName, boolean approved) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(managerEmail);

            if (approved) {
                message.setSubject("✅ Manager Account Approved");
                message.setText(
                        "Hello " + managerName + ",\n\n" +
                                "Congratulations! Your manager account has been approved.\n\n" +
                                "You can now log in to the Inventory Management System and start managing your assigned category.\n\n"
                                +
                                "Best regards,\n" +
                                "Inventory Management System");
            } else {
                message.setSubject("❌ Manager Account Rejected");
                message.setText(
                        "Hello " + managerName + ",\n\n" +
                                "We regret to inform you that your manager account registration has been rejected.\n\n"
                                +
                                "If you have any questions, please contact the administrator.\n\n" +
                                "Best regards,\n" +
                                "Inventory Management System");
            }

            mailSender.send(message);
            System.out.println("Manager approval notification sent to: " + managerEmail);
        } catch (Exception e) {
            System.err.println("Failed to send email: " + e.getMessage());
        }
    }

public void sendManagerDisapprovalNotification(String managerEmail, String managerName) {
    try {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromEmail);
        message.setTo(managerEmail);
        message.setSubject("⚠️ Manager Access Suspended");
        message.setText(
                "Hello " + managerName + ",\n\n" +
                        "Your manager account access has been suspended by the administrator.\n\n" +
                        "You will not be able to log in or manage products until your access is restored.\n\n" +
                        "If you have any questions, please contact the administrator.\n\n" +
                        "Best regards,\n" +
                        "Inventory Management System"
        );

        mailSender.send(message);
        System.out.println("Manager disapproval notification sent to: " + managerEmail);
    } catch (Exception e) {
        System.err.println("Failed to send email: " + e.getMessage());
    }
}

public void sendOrderConfirmation(String customerEmail, String customerName, String orderNumber, String totalAmount) {
    try {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromEmail);
        message.setTo(customerEmail);
        message.setSubject("✅ Order Confirmed - " + orderNumber);
        message.setText(
                "Hello " + customerName + ",\n\n" +
                        "Thank you for your order!\n\n" +
                        "Order Number: " + orderNumber + "\n" +
                        "Total Amount: $" + totalAmount + "\n" +
                        "Payment Status: PAID\n\n" +
                        "Your order is being processed and will be shipped soon.\n\n" +
                        "Best regards,\n" +
                        "Inventory Management System"
        );

        mailSender.send(message);
        System.out.println("Order confirmation sent to: " + customerEmail);
    } catch (Exception e) {
        System.err.println("Failed to send email: " + e.getMessage());
    }
}
}
