package com.product_service.controller;


//import com.auth_service_Project.dto.ApiResponseDto;
import com.product_service.dto.ApiResponse;
import com.product_service.dto.CategoryDto;
import com.product_service.dto.ProductDto;
import com.product_service.service.CategoryService;
import com.product_service.service.ProductService;
import com.product_service.service.S3Service;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/v1/product")
public class ProductController {


    private CategoryService categoryService;
    private ProductService productService;
    private S3Service s3Service;


    public ProductController(CategoryService categoryService, ProductService productService, S3Service s3Service) {
        this.categoryService = categoryService;
        this.productService = productService;
        this.s3Service = s3Service;
    }


    @GetMapping("/list/categories")
    public ResponseEntity<ApiResponse<List<CategoryDto>>> getCategorys() {
        List<CategoryDto> categoriesDto = categoryService.findAll();
        ApiResponse<List<CategoryDto>> apiResponse = new ApiResponse<>();
        if(categoriesDto!=null) {
            apiResponse.setStatus("All categories data fetched");
            apiResponse.setId(200);
            apiResponse.setData(categoriesDto);

            return new ResponseEntity<>(apiResponse, HttpStatus.OK);
        }

        apiResponse.setStatus("All categories data fetched");
        apiResponse.setId(500);
        apiResponse.setData(categoriesDto);

        return new ResponseEntity<>(apiResponse, HttpStatus.INTERNAL_SERVER_ERROR);

    }

    @GetMapping("/list/search")
    public ResponseEntity<ApiResponse<List<ProductDto>>> searchProducts(@RequestParam String keyword ) {
        List<ProductDto> productsDto = productService.searchProducts(keyword);
        ApiResponse<List<ProductDto>> apiResponse = new ApiResponse<>();
        if(productsDto!=null) {
            apiResponse.setStatus("All categories data fetched");
            apiResponse.setId(200);
            apiResponse.setData(productsDto);

            return new ResponseEntity<>(apiResponse, HttpStatus.OK);
        }

        apiResponse.setStatus("All categories data fetched");
        apiResponse.setId(500);
        apiResponse.setData(productsDto);

        return new ResponseEntity<>(apiResponse, HttpStatus.INTERNAL_SERVER_ERROR);

    }

    @PostMapping("/add")
    public ResponseEntity<ApiResponse<String>> addProduct(){
        ApiResponse<String> apiResponse = new ApiResponse<>();
        apiResponse.setStatus("Added");
        apiResponse.setId(201);
        apiResponse.setData("Product is successfully add");
        return new ResponseEntity<>(apiResponse,HttpStatus.CREATED);
    }

    @PostMapping("/upload")
    public ResponseEntity<List<String>> uploadFile(
            @RequestParam("file") MultipartFile[] files,
            @RequestParam("brandId") int brandId
    ) throws IOException {

        List<String> urls = new ArrayList<>();

        for (MultipartFile file : files) {
            String url = s3Service.uploadFile(file,brandId);
            if(url!=null){
                urls.add(url);
            }
        }

        return ResponseEntity.ok(urls);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ProductDto>> getProductById(
            @PathVariable Integer id) {

        ProductDto productDto =
                productService.getProductById(id);

        ApiResponse<ProductDto> response =
                new ApiResponse<>();

        response.setStatus("Product fetched successfully");
        response.setId(200);
        response.setData(productDto);

        return ResponseEntity.ok(response);
    }


}
