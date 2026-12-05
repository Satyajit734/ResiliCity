
package com.resilicity.service;

import com.resilicity.model.Incident;
import com.resilicity.repository.IncidentRepository;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class IncidentService {

    private static final Logger log =
            LoggerFactory.getLogger(IncidentService.class);

    private final IncidentRepository incidentRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public IncidentService(
            IncidentRepository incidentRepository,
            SimpMessagingTemplate messagingTemplate) {

        this.incidentRepository = incidentRepository;
        this.messagingTemplate = messagingTemplate;
    }

    public Incident createIncident(Incident incident) {

        // Save incident to MongoDB
        Incident savedIncident = incidentRepository.save(incident);

        log.info("Incident saved with ID: {}", savedIncident.getId());

        // Send a simple text notification through WebSocket
        messagingTemplate.convertAndSend(
                "/topic/incidents",
                "New incident created: " + savedIncident.getId()
        );

        log.info("Incident notification sent to /topic/incidents");

        return savedIncident;
    }

    public List<Incident> getAllIncidents() {
        return incidentRepository.findAll();
    }
}
