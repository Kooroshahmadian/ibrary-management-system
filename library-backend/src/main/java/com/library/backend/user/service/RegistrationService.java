package com.library.backend.user.service;

import com.library.backend.user.entity.Role;
import com.library.backend.user.entity.User;
import com.library.backend.user.entity.UserRole;
import com.library.backend.user.repository.RoleRepository;
import com.library.backend.user.repository.UserRepository;
import com.library.backend.user.repository.UserRoleRepository;
import java.nio.charset.StandardCharsets;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class RegistrationService {

    private static final long DEFAULT_ROLE_ID = 2L;

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final UserRoleRepository userRoleRepository;
    private final PasswordEncoder passwordEncoder;

    public RegistrationService(
            UserRepository userRepository,
            RoleRepository roleRepository,
            UserRoleRepository userRoleRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.userRoleRepository = userRoleRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public void register(
            String name,
            String lastName,
            String phoneNumber,
            String password
    ) {
        validateInput(name, lastName, phoneNumber, password);

        if (userRepository.findByPhoneNumber(phoneNumber).isPresent()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Phone number is already registered"
            );
        }

        Role defaultRole = roleRepository.findById(DEFAULT_ROLE_ID)
                .orElseThrow(() -> new IllegalStateException("Default role is missing"));

        User user = new User();
        user.setName(name.strip());
        user.setLastName(lastName.strip());
        user.setPhoneNumber(phoneNumber);
        user.setPasswordHash(passwordEncoder.encode(password));

        User savedUser = userRepository.save(user);

        UserRole userRole = new UserRole();
        userRole.setUser(savedUser);
        userRole.setRole(defaultRole);
        userRoleRepository.save(userRole);
    }

    private void validateInput(
            String name,
            String lastName,
            String phoneNumber,
            String password
    ) {
        if (name == null || name.isBlank()
                || lastName == null || lastName.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Name and last name are required"
            );
        }

        if (phoneNumber == null || !phoneNumber.matches("09[0-9]{9}")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Phone number must have the format 09xxxxxxxxx"
            );
        }

        if (password == null || password.isBlank()
                || password.codePointCount(0, password.length()) < 8
                || password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Password must have at least 8 characters and at most 72 UTF-8 bytes"
            );
        }
    }
}