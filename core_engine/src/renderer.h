#pragma once

#include "layer_manager.h"
#include <GL/glew.h>
#include <GLFW/glfw3.h>
#include <memory>

class MediaDecoder;

class Renderer {
public:
    Renderer();
    ~Renderer();
    
    bool Initialize(int width, int height);
    void Shutdown();
    
    void BeginFrame();
    void RenderLayer(const LayerData& layer);
    void EndFrame();
    
    void SetViewport(int width, int height);

private:
    bool CreateShaders();
    void LoadTexture(const std::string& path, GLuint& texture_id);
    
    GLFWwindow* window_;
    int width_, height_;
    
    // Shader program
    GLuint shader_program_;
    GLuint vertex_shader_;
    GLuint fragment_shader_;
    
    // Quad VAO/VBO for rendering
    GLuint quad_vao_;
    GLuint quad_vbo_;
    
    // Uniform locations
    GLint u_mvp_location_;
    GLint u_texture_location_;
    GLint u_opacity_location_;
    
    std::unique_ptr<MediaDecoder> media_decoder_;
};