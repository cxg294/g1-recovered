// Chrome 74 兼容性检测脚本
// 在页面加载时运行，检测关键功能支持情况

(function() {
    'use strict';
    
    var compatibilityResults = {
        cssGrid: false,
        cssAnimations: false,
        cssTransforms: false,
        flexbox: false,
        javascript: false,
        overall: false
    };

    // 检测CSS Grid支持
    function checkCSSGrid() {
        try {
            var testEl = document.createElement('div');
            testEl.style.display = 'grid';
            compatibilityResults.cssGrid = testEl.style.display === 'grid';
        } catch (e) {
            compatibilityResults.cssGrid = false;
        }
    }

    // 检测CSS动画支持
    function checkCSSAnimations() {
        try {
            var testEl = document.createElement('div');
            testEl.style.animation = 'test 1s';
            compatibilityResults.cssAnimations = testEl.style.animation.indexOf('test') !== -1;
        } catch (e) {
            compatibilityResults.cssAnimations = false;
        }
    }

    // 检测CSS变换支持
    function checkCSSTransforms() {
        try {
            var testEl = document.createElement('div');
            testEl.style.transform = 'translateX(1px)';
            compatibilityResults.cssTransforms = testEl.style.transform !== '';
        } catch (e) {
            compatibilityResults.cssTransforms = false;
        }
    }

    // 检测Flexbox支持
    function checkFlexbox() {
        try {
            var testEl = document.createElement('div');
            testEl.style.display = 'flex';
            compatibilityResults.flexbox = testEl.style.display === 'flex';
        } catch (e) {
            compatibilityResults.flexbox = false;
        }
    }

    // 检测JavaScript特性
    function checkJavaScript() {
        try {
            // 检测基本的JavaScript功能
            var testObj = {
                test: true
            };
            var hasClassList = !!document.createElement('div').classList;
            var hasQuerySelector = !!document.querySelector;
            var hasAddEventListener = !!document.addEventListener;
            
            compatibilityResults.javascript = hasClassList && hasQuerySelector && hasAddEventListener;
        } catch (e) {
            compatibilityResults.javascript = false;
        }
    }

    // 运行所有检测
    function runCompatibilityCheck() {
        checkCSSGrid();
        checkCSSAnimations();
        checkCSSTransforms();
        checkFlexbox();
        checkJavaScript();
        
        // 计算总体兼容性
        var supportCount = 0;
        var totalTests = 0;
        for (var key in compatibilityResults) {
            if (key !== 'overall') {
                totalTests++;
                if (compatibilityResults[key]) {
                    supportCount++;
                }
            }
        }
        
        compatibilityResults.overall = supportCount >= 4; // 至少支持4项功能
        
        return compatibilityResults;
    }

    // 显示兼容性结果
    function displayResults(results) {
        console.log('Chrome 74 兼容性检测结果:');
        console.log('CSS Grid支持:', results.cssGrid ? '✓' : '✗');
        console.log('CSS动画支持:', results.cssAnimations ? '✓' : '✗');
        console.log('CSS变换支持:', results.cssTransforms ? '✓' : '✗');
        console.log('Flexbox支持:', results.flexbox ? '✓' : '✗');
        console.log('JavaScript特性:', results.javascript ? '✓' : '✗');
        console.log('总体兼容性:', results.overall ? '✓ 良好' : '✗ 需要注意');
        
        // 如果总体兼容性不好，显示警告
        if (!results.overall) {
            console.warn('检测到兼容性问题，建议在Chrome 74中测试所有功能');
        }
    }

    // 当DOM准备好时运行检测
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function() {
            var results = runCompatibilityCheck();
            displayResults(results);
        });
    } else {
        var results = runCompatibilityCheck();
        displayResults(results);
    }

    // 将结果暴露给全局作用域，便于调试
    window.Chrome74Compatibility = compatibilityResults;

})(); 