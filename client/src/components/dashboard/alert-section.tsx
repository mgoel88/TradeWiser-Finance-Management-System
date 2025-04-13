interface AlertSectionProps {
  title: string;
  message: string;
  type: 'warning' | 'info' | 'error' | 'success';
  actionLabel?: string;
  onAction?: () => void;
}

const AlertSection = ({ 
  title, 
  message, 
  type = 'warning', 
  actionLabel, 
  onAction 
}: AlertSectionProps) => {
  
  const getStyles = () => {
    switch (type) {
      case 'warning':
        return {
          bg: 'bg-warning-50',
          border: 'border-warning',
          icon: 'warning',
          iconColor: 'text-warning',
          titleColor: 'text-warning-800',
          messageColor: 'text-warning-700',
          buttonColor: 'text-primary-700 hover:text-primary-800'
        };
      case 'info':
        return {
          bg: 'bg-blue-50',
          border: 'border-blue-400',
          icon: 'info',
          iconColor: 'text-blue-500',
          titleColor: 'text-blue-800',
          messageColor: 'text-blue-700',
          buttonColor: 'text-blue-700 hover:text-blue-800'
        };
      case 'error':
        return {
          bg: 'bg-red-50',
          border: 'border-red-400',
          icon: 'error',
          iconColor: 'text-red-500',
          titleColor: 'text-red-800',
          messageColor: 'text-red-700',
          buttonColor: 'text-red-700 hover:text-red-800'
        };
      case 'success':
        return {
          bg: 'bg-green-50',
          border: 'border-green-400',
          icon: 'check_circle',
          iconColor: 'text-green-500',
          titleColor: 'text-green-800',
          messageColor: 'text-green-700',
          buttonColor: 'text-green-700 hover:text-green-800'
        };
    }
  };
  
  const styles = getStyles();
  
  return (
    <div className={`mb-6 ${styles.bg} border-l-4 ${styles.border} p-4 rounded-md flex items-start`}>
      <span className={`material-icons ${styles.iconColor} mr-3`}>{styles.icon}</span>
      <div>
        <h3 className={`font-medium ${styles.titleColor}`}>{title}</h3>
        <p className={`${styles.messageColor} text-sm`}>{message}</p>
        {actionLabel && onAction && (
          <div className="mt-2">
            <button 
              className={`text-sm font-medium ${styles.buttonColor}`}
              onClick={onAction}
            >
              {actionLabel}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AlertSection;
