package com.agent.multi_agent_wedding_planner.controller;

import com.agent.multi_agent_wedding_planner.agent.WeddingPlannerAgent;
import com.agent.multi_agent_wedding_planner.model.WeddingPlan;
import com.agent.multi_agent_wedding_planner.model.WeddingRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/weddings")
public class WeddingController {

    private final WeddingPlannerAgent weddingPlannerAgent;

    public WeddingController(
            WeddingPlannerAgent weddingPlannerAgent
    ) {
        this.weddingPlannerAgent = weddingPlannerAgent;
    }

    @PostMapping("/plan")
    public ResponseEntity<WeddingPlan> createPlan(
            @Valid @RequestBody WeddingRequest request
    ) {

        // Send the user's request to the planner agent
        WeddingPlan plan =
                weddingPlannerAgent.createPlan(
                        request.message()
                );

        // Return the generated wedding plan
        return ResponseEntity.ok(plan);
    }
}