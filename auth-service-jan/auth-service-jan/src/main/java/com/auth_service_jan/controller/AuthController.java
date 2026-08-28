package com.auth_service_jan.controller;
import com.auth_service_jan.dto.APIResponse;
import com.auth_service_jan.dto.LoginDto;
import com.auth_service_jan.dto.UserDto;
import com.auth_service_jan.entity.User;
import com.auth_service_jan.repository.UserRepository;
import com.auth_service_jan.service.JWTService;
import com.auth_service_jan.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private UserService userService;
    private UserRepository userRepository;
    private AuthenticationManager authManager;
    private JWTService jwtService;

    public AuthController(UserService userService, UserRepository userRepository, AuthenticationManager authManager, JWTService jwtService) {
        this.userService = userService;
        this.userRepository = userRepository;
        this.authManager = authManager;
        this.jwtService = jwtService;
    }

    @PostMapping("/store_signup")
    public ResponseEntity<APIResponse<String>> newStore(@RequestBody UserDto userDto){
        APIResponse<String> response=new APIResponse<>();

        if(userRepository.existsByEmail(userDto.getEmail())){
            response.setMessage("Error");
            response.setStatus(500);
            response.setData("Email already exists");
            return new ResponseEntity<>(response, HttpStatus.INTERNAL_SERVER_ERROR);
        }
        if(userRepository.existsByUserName(userDto.getUserName())){
            response.setMessage("Error");
            response.setStatus(500);
            response.setData("UserName already exists");
            return new ResponseEntity<>(response, HttpStatus.INTERNAL_SERVER_ERROR);
        }
        userDto.setRole("ROLE_STORE");
        userService.addUser(userDto);
        response.setMessage("Done");
        response.setStatus(201);
        response.setData("Registration completed");
        return new ResponseEntity<>(response,HttpStatus.CREATED);
    }

    @PostMapping("/customer_signup")
    public ResponseEntity<APIResponse<String>> newCustomer(@RequestBody UserDto userDto){
        APIResponse<String> response=new APIResponse<>();

        if(userRepository.existsByEmail(userDto.getEmail())){
            response.setMessage("Error");
            response.setStatus(500);
            response.setData("Email already exists");
            return new ResponseEntity<>(response, HttpStatus.INTERNAL_SERVER_ERROR);
        }
        if(userRepository.existsByUserName(userDto.getUserName())){
            response.setMessage("Error");
            response.setStatus(500);
            response.setData("UserName already exists");
            return new ResponseEntity<>(response, HttpStatus.INTERNAL_SERVER_ERROR);
        }
        userDto.setRole("ROLE_CUSTOMER");
        userService.addUser(userDto);
        response.setMessage("Done");
        response.setStatus(201);
        response.setData("Registration completed");
        return new ResponseEntity<>(response,HttpStatus.CREATED);
    }

//    @PostMapping("/login")
//    public ResponseEntity<APIResponse<String>> login(@RequestBody LoginDto loginDto){
//        System.out.println("Login API called");
//        APIResponse<String> response=new APIResponse<>();
//        UsernamePasswordAuthenticationToken authenticationToken=new UsernamePasswordAuthenticationToken(loginDto.getUserName(),loginDto.getPassword());
//        Authentication authentication=authManager.authenticate(authenticationToken);
//        if(authentication.isAuthenticated()){
//            String token = jwtService.generateToken(loginDto.getUserName(), "Admin");
//            response.setMessage("Logged in");
//            response.setStatus(201);
//            response.setData(token);
//            return new ResponseEntity<>(response,HttpStatus.valueOf(response.getStatus()));
//        }
//        response.setMessage("Error");
//        response.setStatus(500);
//        response.setData("Username/Password is incorrect");
//        return new ResponseEntity<>(response,HttpStatus.valueOf(response.getStatus()));
//    }

    @PostMapping("/login")
    public ResponseEntity<APIResponse<String>> login(
            @RequestBody LoginDto loginDto
    ) {

        System.out.println("Login API called");

        APIResponse<String> response = new APIResponse<>();


        // ==========================================
        // AUTHENTICATE USER
        // ==========================================

        UsernamePasswordAuthenticationToken authenticationToken =
                new UsernamePasswordAuthenticationToken(
                        loginDto.getUserName(),
                        loginDto.getPassword()
                );

        Authentication authentication =
                authManager.authenticate(authenticationToken);


        // ==========================================
        // LOGIN SUCCESS
        // ==========================================

        if (authentication.isAuthenticated()) {

            // Get actual user from database
            User user =
                    userRepository.findByUserName(
                            loginDto.getUserName()
                    );


            // Get actual user role
            String role = user.getRole();


            // Get actual database user ID
            Long userId = user.getId();


            System.out.println("User ID: " + userId);
            System.out.println("Username: " + user.getUserName());
            System.out.println("Role: " + role);


            // ==========================================
            // GENERATE JWT
            // ==========================================

            String token =
                    jwtService.generateToken(
                            user.getUserName(),
                            userId,
                            role
                    );


            response.setMessage("Logged in");

            response.setStatus(200);

            response.setData(token);


            return new ResponseEntity<>(
                    response,
                    HttpStatus.OK
            );
        }


        // ==========================================
        // LOGIN FAILED
        // ==========================================

        response.setMessage("Error");

        response.setStatus(401);

        response.setData(
                "Username/Password is incorrect"
        );


        return new ResponseEntity<>(
                response,
                HttpStatus.UNAUTHORIZED
        );
    }
    @GetMapping("/get-user")
    public User getUser(@RequestParam String username) {
        return userRepository.findByUserName(username);
    }
//    @GetMapping("/test")
//    public String test() {
//        System.out.println("TEST API");
//        return "Working";
//    }
}
