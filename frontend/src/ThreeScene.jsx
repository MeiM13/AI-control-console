import { useEffect, useRef } from "react";
import * as THREE from "three";


export default function ThreeScene({ actionQueue = [], popAction }) {
    const cubesRef = useRef({});
    const mountRef = useRef(null);
    const queueRef = useRef(actionQueue);
    const currentActionRef = useRef(null);
    const runtimeRef = useRef(null);

    useEffect(() => {
        queueRef.current = actionQueue;
    }, [actionQueue]);

    useEffect(() => {
        const mount = mountRef.current;

        // 场景 （包含各种物体 、 光源）
        const scene = new THREE.Scene();


        // 相机 （观察场景的视角）
        const camera = new THREE.PerspectiveCamera(
            75,
            800 / 600,
            0.1,
            1000
        );
        camera.position.z = 5;

        // 渲染器 （将场景和相机渲染到屏幕上）
        const renderer = new THREE.WebGLRenderer();
        renderer.setSize(800, 600);
        const timer = new THREE.Timer();
        timer.connect(document);

        // 将渲染器的 DOM 元素添加到页面中
        mount.appendChild(renderer.domElement);


        //网格（物体） = 几何 + 材质
        const redCube = new THREE.Mesh(
            new THREE.BoxGeometry(),
            new THREE.MeshBasicMaterial({ color: "red" })
        );
        redCube.position.x = -1;
        const blueCube = new THREE.Mesh(
            new THREE.BoxGeometry(),
            new THREE.MeshBasicMaterial({ color: 'blue' }))
        blueCube.position.x = 1;

        // 将物体添加到场景中
        scene.add(redCube);
        scene.add(blueCube);

        // 将物体添加到引用中，方便后续操作
        cubesRef.current["red"] = redCube;
        cubesRef.current["blue"] = blueCube;

        const actionSystems = {
            move_box: (cube, action, runtime, delta) => {
                const rawValue = Number(action.value ?? 100);
                const direction = action.direction === "left" ? -1 : 1;
                const distance = (Number.isFinite(rawValue) ? rawValue : 100) / 100;

                if (!runtime.initialized) {
                    runtime.remaining = Math.abs(distance);
                    runtime.direction = direction;
                    runtime.speed = 1;
                    runtime.initialized = true;
                }

                const step = Math.min(runtime.remaining, runtime.speed * delta);
                cube.position.x += runtime.direction * step;
                runtime.remaining -= step;

                return runtime.remaining <= 0;
            },
            change_color: (cube, action) => {
                cube.material.color.set(action.value);
                return true;
            },
            rotation: (cube, action) => {
                const degrees = Number(action.value ?? 0);
                const radians = (Number.isFinite(degrees) ? degrees : 0) * Math.PI / 180;
                cube.rotation.y += radians;
                return true;
            },
        };

        function animate(timestamp) {
            requestAnimationFrame(animate);
            timer.update(timestamp);
            const delta = timer.getDelta();

            if (!currentActionRef.current && queueRef.current.length > 0) {
                currentActionRef.current = queueRef.current[0];
                runtimeRef.current = { initialized: false };
            }

            if (currentActionRef.current) {
                const action = currentActionRef.current;
                const cube = cubesRef.current[action.target];
                const actionSystem = actionSystems[action.action];

                if (!cube || !actionSystem) {
                    currentActionRef.current = null;
                    runtimeRef.current = null;
                    popAction?.();
                } else {
                    const done = actionSystem(cube, action, runtimeRef.current, delta);
                    if (done) {
                        currentActionRef.current = null;
                        runtimeRef.current = null;
                        popAction?.();
                    }
                }
            }

            renderer.render(scene, camera);
        }

        animate();

        return () => {
            if (mount && renderer.domElement) {
                mount.removeChild(renderer.domElement);
            }
            renderer.dispose();
            timer.dispose();
            cubesRef.current = {};
            currentActionRef.current = null;
            runtimeRef.current = null;
            queueRef.current = [];
        }
    }, [popAction]);

    return <div ref={mountRef} />;
}