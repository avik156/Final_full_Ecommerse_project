package com.product_service.service;

import com.product_service.dto.ProductDto;
import com.product_service.entity.Product;
import com.product_service.mapper.ProductMapper;
import com.product_service.repository.ProductRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class ProductServiceimpl implements ProductService {

    private final ProductRepository productRepository;

    public ProductServiceimpl(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Override
    public List<ProductDto> searchProducts(String keyword) {

        List<Product> products =
                productRepository.searchProducts(keyword);

        List<ProductDto> dtoList = new ArrayList<>();

        for (Product p : products) {

            ProductDto productDto =
                    ProductMapper.convertCategoryToDto(p);

            dtoList.add(productDto);
        }

        return dtoList;
    }

    @Override
    public ProductDto getProductById(Integer id) {

        Product product = productRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Product not found"));

        return ProductMapper.convertCategoryToDto(product);
    }
}