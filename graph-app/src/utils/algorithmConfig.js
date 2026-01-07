export const ML_ALGORITHMS = {
  LogisticRegression: {
    displayName: 'Logistic Regression',
    library: 'sklearn',
    description: 'Linear model for binary/multiclass classification',
    parameters: {
      max_iter: {
        type: 'number',
        default: 100,
        label: 'Max Iterations',
        min: 1,
        max: 1000
      },
      C: {
        type: 'number',
        default: 1.0,
        label: 'Regularization (C)',
        min: 0.001,
        max: 100,
        step: 0.1
      },
      solver: {
        type: 'select',
        default: 'lbfgs',
        label: 'Solver',
        options: ['lbfgs', 'liblinear', 'newton-cg', 'sag', 'saga']
      },
      penalty: {
        type: 'select',
        default: 'l2',
        label: 'Penalty',
        options: ['l1', 'l2', 'elasticnet', 'none']
      }
    }
  },
  XGBoost: {
    displayName: 'XGBoost',
    library: 'xgboost',
    description: 'Gradient boosting framework',
    parameters: {
      max_depth: {
        type: 'number',
        default: 6,
        label: 'Max Depth',
        min: 1,
        max: 20
      },
      learning_rate: {
        type: 'number',
        default: 0.3,
        label: 'Learning Rate',
        min: 0.001,
        max: 1,
        step: 0.01
      },
      n_estimators: {
        type: 'number',
        default: 100,
        label: 'Number of Trees',
        min: 10,
        max: 1000
      },
      objective: {
        type: 'select',
        default: 'binary:logistic',
        label: 'Objective',
        options: ['binary:logistic', 'multi:softmax', 'multi:softprob']
      }
    }
  },
  LightGBM: {
    displayName: 'LightGBM',
    library: 'lightgbm',
    description: 'Fast gradient boosting framework',
    parameters: {
      max_depth: {
        type: 'number',
        default: -1,
        label: 'Max Depth (-1 = no limit)',
        min: -1,
        max: 50
      },
      learning_rate: {
        type: 'number',
        default: 0.1,
        label: 'Learning Rate',
        min: 0.001,
        max: 1,
        step: 0.01
      },
      n_estimators: {
        type: 'number',
        default: 100,
        label: 'Number of Trees',
        min: 10,
        max: 1000
      },
      num_leaves: {
        type: 'number',
        default: 31,
        label: 'Number of Leaves',
        min: 2,
        max: 1000
      }
    }
  },
  DecisionTree: {
    displayName: 'Decision Tree',
    library: 'sklearn',
    description: 'Simple tree-based classifier',
    parameters: {
      max_depth: {
        type: 'number',
        default: null,
        label: 'Max Depth (null = unlimited)',
        min: 1,
        max: 50,
        nullable: true
      },
      min_samples_split: {
        type: 'number',
        default: 2,
        label: 'Min Samples Split',
        min: 2,
        max: 100
      },
      min_samples_leaf: {
        type: 'number',
        default: 1,
        label: 'Min Samples Leaf',
        min: 1,
        max: 100
      },
      criterion: {
        type: 'select',
        default: 'gini',
        label: 'Split Criterion',
        options: ['gini', 'entropy']
      }
    }
  },
  RandomForest: {
    displayName: 'Random Forest',
    library: 'sklearn',
    description: 'Ensemble of decision trees',
    parameters: {
      n_estimators: {
        type: 'number',
        default: 100,
        label: 'Number of Trees',
        min: 10,
        max: 1000
      },
      max_depth: {
        type: 'number',
        default: null,
        label: 'Max Depth (null = unlimited)',
        min: 1,
        max: 50,
        nullable: true
      },
      min_samples_split: {
        type: 'number',
        default: 2,
        label: 'Min Samples Split',
        min: 2,
        max: 100
      },
      min_samples_leaf: {
        type: 'number',
        default: 1,
        label: 'Min Samples Leaf',
        min: 1,
        max: 100
      }
    }
  }
};

// Helper function to initialize algorithm state
export const initializeAlgorithmState = () => {
  const state = {};
  Object.keys(ML_ALGORITHMS).forEach(algoKey => {
    const algo = ML_ALGORITHMS[algoKey];
    const params = {};
    Object.keys(algo.parameters).forEach(paramKey => {
      params[paramKey] = algo.parameters[paramKey].default;
    });
    state[algoKey] = {
      selected: false,
      params
    };
  });
  return state;
};
