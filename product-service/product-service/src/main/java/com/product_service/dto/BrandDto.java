package com.product_service.dto;

import com.product_service.entity.Brand;
import com.product_service.entity.Image;
import com.product_service.entity.Product;
import com.product_service.entity.Size;

import java.math.BigDecimal;
import java.util.LinkedHashSet;
import java.util.Set;

public class BrandDto {
    private int id;
    private String name;
    private BigDecimal price;

    public Product getProduct() {
        return product;
    }

    public void setProduct(Product product) {
        this.product = product;
    }

    public Brand getBrand() {
        return brand;
    }

    public void setBrand(Brand brand) {
        this.brand = brand;
    }

    private Brand brand;

    private Product product;

    private Set<Size> sizes = new LinkedHashSet<>();

    private Set<Image> images = new LinkedHashSet<>();



    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public Set<Image> getImages() {
        return images;
    }

    public void setImages(Set<Image> images) {
        this.images = images;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }



    public Set<Size> getSizes() {
        return sizes;
    }

    public void setSizes(Set<Size> sizes) {
        this.sizes = sizes;
    }
}
