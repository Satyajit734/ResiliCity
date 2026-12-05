
package com.resilicity.service;

import com.resilicity.model.Incident;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
public class IncidentNotificationService {

    private final SimpMessagingTemplate messagingTemplate;

    public IncidentNotificationService(
            SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    public void sendIncidentNotification(Incident incident) {
        messagingTemplate.convertAndSend(
                "/topic/incidents", incident);
    }
}
