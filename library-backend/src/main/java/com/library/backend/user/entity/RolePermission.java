package com.library.backend.user.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;
import java.time.Instant;

@Entity
@Table(name = "role_permissions")
public class RolePermission {

    @Id
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private Role role;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private Permission permission;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private Instant createdAt;
}