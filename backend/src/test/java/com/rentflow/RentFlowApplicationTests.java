package com.rentflow;

import com.rentflow.dto.request.LoginRequest;
import com.rentflow.dto.request.RegisterRequest;
import com.rentflow.enums.UserRole;
import com.rentflow.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class RentFlowApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @BeforeEach
    void setUp() {
        userRepository.deleteAll();
    }

    @Test
    void contextLoads() {
        // Verifies the Spring context starts without errors
    }

    @Test
    void registerAndLoginFlow() throws Exception {
        // 1. Register
        RegisterRequest registerRequest = new RegisterRequest();
        registerRequest.setName("Test Landlord");
        registerRequest.setEmail("test@rentflow.com");
        registerRequest.setPassword("securepass");
        registerRequest.setRole(UserRole.LANDLORD);
        registerRequest.setCompanyName("Acme Property Management");

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(registerRequest)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.email").value("test@rentflow.com"))
                .andExpect(jsonPath("$.role").value("LANDLORD"))
                .andExpect(jsonPath("$.companyName").value("Acme Property Management"));

        // 2. Login with the same credentials
        LoginRequest loginRequest = new LoginRequest();
        loginRequest.setEmail("test@rentflow.com");
        loginRequest.setPassword("securepass");

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty());
    }

    @Test
    void protectedEndpointRequiresToken() throws Exception {
        mockMvc.perform(get("/api/properties"))
                .andExpect(status().isForbidden());
    }

    @Test
    void loginWithInvalidCredentialsFails() throws Exception {
        LoginRequest loginRequest = new LoginRequest();
        loginRequest.setEmail("nobody@rentflow.com");
        loginRequest.setPassword("wrongpassword");

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isUnauthorized());
    }
}
