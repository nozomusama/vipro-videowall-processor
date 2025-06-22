cmake_minimum_required(VERSION 3.16)
project(ViProEngine)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

find_package(OpenGL REQUIRED)
find_package(GLEW REQUIRED)
find_package(glfw3 REQUIRED)
find_package(Threads REQUIRED)
find_package(Protobuf REQUIRED)
find_package(PkgConfig REQUIRED)

# Find gRPC using pkg-config
pkg_check_modules(GRPC REQUIRED grpc++ grpc)

# Find GLM
find_path(GLM_INCLUDE_DIR glm/glm.hpp)

pkg_check_modules(LIBAV REQUIRED
    libavcodec
    libavformat
    libavutil
    libswscale
    libswresample
)

set(PROTO_FILES
    ${CMAKE_SOURCE_DIR}/../protocol/engine_protocol.proto
)

# For simplicity, we'll skip protobuf generation in this build
# protobuf_generate_cpp(PROTO_SRCS PROTO_HDRS ${PROTO_FILES})
# grpc_generate_cpp(GRPC_SRCS GRPC_HDRS ${CMAKE_SOURCE_DIR}/../protocol ${PROTO_FILES})

add_executable(vipro_engine
    src/main.cpp
    src/engine.cpp
    src/layer_manager.cpp
    src/media_decoder.cpp
    src/renderer.cpp
    src/grpc_server.cpp
)

target_include_directories(vipro_engine PRIVATE
    ${CMAKE_CURRENT_BINARY_DIR}
    ${LIBAV_INCLUDE_DIRS}
    ${GRPC_INCLUDE_DIRS}
    ${GLM_INCLUDE_DIR}
)

target_link_libraries(vipro_engine
    ${OPENGL_LIBRARIES}
    GLEW::GLEW
    glfw
    ${LIBAV_LIBRARIES}
    ${CMAKE_THREAD_LIBS_INIT}
    ${PROTOBUF_LIBRARIES}
    ${GRPC_LIBRARIES}
)

target_compile_options(vipro_engine PRIVATE ${LIBAV_CFLAGS_OTHER})