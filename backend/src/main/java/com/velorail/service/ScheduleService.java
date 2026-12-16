
package com.velorail.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.velorail.enums.UserRole;
import com.velorail.model.Schedule;
import com.velorail.model.Train;
import com.velorail.model.User;
import com.velorail.repository.ScheduleRepository;
import com.velorail.repository.TrainRepository;
import com.velorail.repository.UserRepository;

@Service
public class ScheduleService {

    private final ScheduleRepository scheduleRepository;
    private final TrainRepository trainRepository;
    private final UserRepository userRepository;

    public ScheduleService(
            ScheduleRepository scheduleRepository,
            TrainRepository trainRepository,
            UserRepository userRepository) {

        this.scheduleRepository = scheduleRepository;
        this.trainRepository = trainRepository;
        this.userRepository = userRepository;
    }

    // Check whether the logged-in user is an admin
    private void checkAdmin() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null
                || !authentication.isAuthenticated()
                || "anonymousUser".equals(authentication.getName())) {

            throw new AccessDeniedException("Please login first.");
        }

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new AccessDeniedException("User not found."));

        if (user.getRole() != UserRole.ADMIN) {
            throw new AccessDeniedException(
                    "Only admins can manage schedules.");
        }
    }

    // Validate schedule details
    private void validateSchedule(
            LocalDate journeyDate,
            String source,
            String destination,
            String departure,
            String arrival) {

        if (journeyDate == null) {
            throw new IllegalArgumentException(
                    "Journey date is required.");
        }

        if (source == null || source.isBlank()
                || destination == null || destination.isBlank()) {

            throw new IllegalArgumentException(
                    "Source and destination are required.");
        }

        if (source.trim().equalsIgnoreCase(destination.trim())) {
            throw new IllegalArgumentException(
                    "Source and destination cannot be the same.");
        }

        if (departure == null || departure.isBlank()
                || arrival == null || arrival.isBlank()) {

            throw new IllegalArgumentException(
                    "Departure and arrival times are required.");
        }
    }

    // Prevent duplicate schedules for the same train and date
    private void checkDuplicate(
            Long trainId,
            LocalDate journeyDate,
            Long currentScheduleId) {

        boolean duplicate = scheduleRepository
                .findByTrain_Id(trainId)
                .stream()
                .anyMatch(schedule ->
                        schedule.getJourneyDate().equals(journeyDate)
                        && !schedule.getScheduleId()
                                .equals(currentScheduleId));

        if (duplicate) {
            throw new IllegalArgumentException(
                    "This train already has a schedule on this date.");
        }
    }

    // Create a new schedule - ADMIN ONLY
    @Transactional
    public Schedule createSchedule(
            Long trainId,
            LocalDate journeyDate,
            String source,
            String destination,
            String departure,
            String arrival) {

        checkAdmin();

        validateSchedule(
                journeyDate, source, destination, departure, arrival);

        Train train = trainRepository.findById(trainId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Train not found."));

        checkDuplicate(trainId, journeyDate, null);

        Schedule schedule = new Schedule();

        schedule.setTrain(train);
        schedule.setJourneyDate(journeyDate);
        schedule.setSource(source.trim());
        schedule.setDestination(destination.trim());
        schedule.setDeparture(departure);
        schedule.setArrival(arrival);

        return scheduleRepository.save(schedule);
    }

    // Get all schedules - AUTHENTICATED USERS
    @Transactional(readOnly = true)
    public List<Schedule> getAllSchedules() {
        return scheduleRepository.findAll();
    }

    // Get schedule by ID - AUTHENTICATED USERS
    @Transactional(readOnly = true)
    public Schedule getScheduleById(Long scheduleId) {

        return scheduleRepository.findById(scheduleId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Schedule not found."));
    }

    // Get schedules by journey date - AUTHENTICATED USERS
    @Transactional(readOnly = true)
    public List<Schedule> getSchedulesByDate(LocalDate date) {
        return scheduleRepository.findByJourneyDate(date);
    }

    // Update an existing schedule - ADMIN ONLY
    @Transactional
    public Schedule updateSchedule(
            Long scheduleId,
            Long trainId,
            LocalDate journeyDate,
            String source,
            String destination,
            String departure,
            String arrival) {

        checkAdmin();

        validateSchedule(
                journeyDate, source, destination, departure, arrival);

        Schedule schedule = scheduleRepository.findById(scheduleId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Schedule not found."));

        Train train = trainRepository.findById(trainId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Train not found."));

        checkDuplicate(trainId, journeyDate, scheduleId);

        schedule.setTrain(train);
        schedule.setJourneyDate(journeyDate);
        schedule.setSource(source.trim());
        schedule.setDestination(destination.trim());
        schedule.setDeparture(departure);
        schedule.setArrival(arrival);

        return scheduleRepository.save(schedule);
    }

    // Delete a schedule - ADMIN ONLY
    @Transactional
    public void deleteSchedule(Long scheduleId) {

        checkAdmin();

        Schedule schedule = scheduleRepository.findById(scheduleId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Schedule not found."));

        scheduleRepository.delete(schedule);
    }
}
